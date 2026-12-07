
const mongoose = require("mongoose");
const { Notification, User } = require("../../models");
const { getIO } = require("../../config/socket");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getRecipientFilter = (recipientId) => ({ recipientId });

const emitToRecipient = (recipientId, event, payload) => {
  try {
    const io = getIO();

    io.to(`user:${recipientId.toString()}`).emit(event, payload);
  } catch (error) {
    // Socket.IO may not be initialized in tests or other execution contexts.
    console.warn(`Unable to emit ${event}:`, error.message);
  }
};

const getUnreadCountForUser = async (recipientId) => {
  return Notification.countDocuments({
    recipientId,
    isRead: false,
  });
};

const emitUnreadCount = async (recipientId) => {
  const unreadCount = await getUnreadCountForUser(recipientId);

  emitToRecipient(recipientId, "notification:unread-count", {
    unreadCount,
  });

  return unreadCount;
};

// Create and deliver a notification.
const createNotification = async ({
  recipientId,
  senderId = null,
  type,
  title,
  message,
  relatedId = null,
  relatedModel = null,
}) => {
  if (!recipientId || !type || !title || !message) {
    throw createError(
      "recipientId, type, title and message are required."
    );
  }

  if (!mongoose.isValidObjectId(recipientId)) {
    throw createError("Invalid notification recipient ID.");
  }

  const recipient = await User.findById(recipientId).select(
    "notificationPreferences"
  );

  if (!recipient) {
    throw createError("Notification recipient not found.", 404);
  }

  // These preferences control in-app notification creation.
  // Types without a matching preference remain enabled by default.
  const preferenceMap = {
    application: "application",
    interview: "interview",
    system: "platform",
  };

  const preferenceField = preferenceMap[type];

  if (
    preferenceField &&
    recipient.notificationPreferences?.[preferenceField] === false
  ) {
    return null;
  }

  const notification = await Notification.create({
    recipientId,
    senderId,
    type,
    title,
    message,
    relatedId,
    relatedModel,
  });

  // Send the saved notification to all active sessions of the recipient.
  emitToRecipient(recipientId, "notification:new", notification);

  // Refresh the unread badge.
  await emitUnreadCount(recipientId);

  return notification;
};

// Get notifications for the logged-in user.
const getMyNotifications = async (recipientId, filters = {}) => {
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const query = getRecipientFilter(recipientId);

  if (typeof filters.isRead === "boolean") {
    query.isRead = filters.isRead;
  }

  if (filters.type) {
    query.type = filters.type;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query)
      .populate("senderId", "name email profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments(query),

    getUnreadCountForUser(recipientId),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      pageSize: limit,
    },
  };
};

const getUnreadCount = async (recipientId) => {
  return getUnreadCountForUser(recipientId);
};

const getNotificationById = async (notificationId, recipientId) => {
  if (!mongoose.isValidObjectId(notificationId)) {
    throw createError("Invalid notification ID.");
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipientId,
  }).populate("senderId", "name email profileImage");

  if (!notification) {
    throw createError("Notification not found.", 404);
  }

  return notification;
};

const markAsRead = async (notificationId, recipientId) => {
  if (!mongoose.isValidObjectId(notificationId)) {
    throw createError("Invalid notification ID.");
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipientId,
  });

  if (!notification) {
    throw createError("Notification not found.", 404);
  }

  // Do not change readAt when the notification was already read.
  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
  }

  const unreadCount = await emitUnreadCount(recipientId);

  emitToRecipient(recipientId, "notification:updated", notification);

  return { notification, unreadCount };
};

const markAllAsRead = async (recipientId) => {
  const readAt = new Date();

  const result = await Notification.updateMany(
    {
      recipientId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt,
      },
    }
  );

  const unreadCount = await emitUnreadCount(recipientId);

  emitToRecipient(recipientId, "notification:all-read", {
    modifiedCount: result.modifiedCount,
    unreadCount,
  });

  return {
    modifiedCount: result.modifiedCount,
    unreadCount,
  };
};

const deleteNotification = async (notificationId, recipientId) => {
  if (!mongoose.isValidObjectId(notificationId)) {
    throw createError("Invalid notification ID.");
  }

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipientId,
  });

  if (!notification) {
    throw createError("Notification not found.", 404);
  }

  const unreadCount = await emitUnreadCount(recipientId);

  emitToRecipient(recipientId, "notification:deleted", {
    notificationId,
    unreadCount,
  });

  return notification;
};

const deleteReadNotifications = async (recipientId) => {
  const result = await Notification.deleteMany({
    recipientId,
    isRead: true,
  });

  const unreadCount = await emitUnreadCount(recipientId);

  return {
    deletedCount: result.deletedCount,
    unreadCount,
  };
};

const getNotificationPreferences = async (userId) => {
  const user = await User.findById(userId).select("notificationPreferences");

  if (!user) {
    throw createError("User not found.", 404);
  }

  return user.notificationPreferences;
};

const updateNotificationPreferences = async (userId, preferences) => {
  const allowedFields = ["email", "interview", "application", "platform"];
  const update = {};

  for (const field of allowedFields) {
    if (preferences[field] !== undefined) {
      if (typeof preferences[field] !== "boolean") {
        throw createError(`${field} preference must be a boolean.`);
      }

      update[`notificationPreferences.${field}`] = preferences[field];
    }
  }

  if (Object.keys(update).length === 0) {
    throw createError("At least one valid preference is required.");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: update },
    { new: true, runValidators: true }
  ).select("notificationPreferences");

  if (!user) {
    throw createError("User not found.", 404);
  }

  return user.notificationPreferences;
};

module.exports = {
  createNotification,
  getMyNotifications,
  getUnreadCount,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteReadNotifications,
  getNotificationPreferences,
  updateNotificationPreferences,
};
