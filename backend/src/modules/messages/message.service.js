const { Message, Conversation, Notification, User } = require("../../models");
const notificationService = require("../notifications/notification.service");

const mongoose = require("mongoose");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Check whether user belongs to conversation

const checkConversationAccess = async (conversationId, userId) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw createError("Invalid conversation ID.");
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
    isActive: true,
  });

  if (!conversation) {
    throw createError("Conversation not found or access denied.", 404);
  }

  return conversation;
};

// CREATE MESSAGE

const createMessage = async (userId, data) => {
  const { conversationId, content, messageType, attachments } = data;

  // Check whether the user belongs to this conversation
  const conversation = await checkConversationAccess(conversationId, userId);

  // Create and save the message
  const message = await Message.create({
    conversationId,
    senderId: userId,
    content: content || "",
    messageType: messageType || "text",
    attachments: attachments || [],
    readBy: [userId],
  });

  // Update conversation's latest message
  conversation.lastMessage = message._id;
  conversation.lastMessageAt = new Date();

  await conversation.save();

  // Find all participants except the sender
  const recipientIds = conversation.participants.filter(
    (participantId) => participantId.toString() !== userId.toString(),
  );

  // Create persistent notifications for recipients
  if (recipientIds.length > 0) {
    const sender = await User.findById(userId).select("name");

    const notificationResults = await Promise.allSettled(
      recipientIds.map((recipientId) =>
        notificationService.createNotification({
          recipientId,
          senderId: userId,
          type: "message",
          title: "New message",
          message: `${sender?.name || "Someone"} sent you a message.`,
          relatedId: conversation._id,
          relatedModel: "Conversation",
        }),
      ),
    );

    notificationResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Message notification failed:", result.reason.message);
      }
    });
  }

  // Return populated message
  return message.populate([
    {
      path: "senderId",
      select: "name email profileImage role",
    },
    {
      path: "conversationId",
    },
  ]);
};

// GET MESSAGES OF A CONVERSATION

const getMessages = async (conversationId, userId, query) => {
  await checkConversationAccess(conversationId, userId);

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 30));
  const skip = (page - 1) * limit;

  const filter = {
    conversationId,
    isDeleted: false,
  };

  if (query.before) {
    filter.createdAt = {
      $lt: new Date(query.before),
    };
  }

  const [messages, total] = await Promise.all([
    Message.find(filter)
      .populate("senderId", "name profileImage role")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Message.countDocuments(filter),
  ]);

  // Reverse so the frontend receives oldest-to-newest order
  messages.reverse();

  return {
    messages,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + messages.length < total,
    },
  };
};

// GET SINGLE MESSAGE
const getMessageById = async (messageId, userId) => {
  const message = await Message.findById(messageId)
    .populate("senderId", "name profileImage role")
    .populate("conversationId");

  if (!message || message.isDeleted) {
    throw createError("Message not found.", 404);
  }

  await checkConversationAccess(message.conversationId._id, userId);

  return message;
};

// MARK A MESSAGE AS READ

const markMessageAsRead = async (messageId, userId) => {
  const message = await Message.findById(messageId);

  if (!message || message.isDeleted) {
    throw createError("Message not found.", 404);
  }

  await checkConversationAccess(message.conversationId, userId);

  // A sender does not need to mark their own message as read.
  if (message.senderId.toString() === userId.toString()) {
    return message;
  }

  const readAt = message.readAt || new Date();

  const updatedMessage = await Message.findByIdAndUpdate(
    messageId,
    {
      $addToSet: { readBy: userId },
      $set: {
        isRead: true,
        readAt,
      },
    },
    { new: true }
  );

  return updatedMessage;
};


// MARK ALL MESSAGES IN A CONVERSATION AS READ

const markConversationAsRead = async (conversationId, userId) => {
  await checkConversationAccess(conversationId, userId);

  const readAt = new Date();

  const result = await Message.updateMany(
    {
      conversationId,
      senderId: { $ne: userId },
      isDeleted: false,
      readBy: { $ne: userId },
    },
    {
      $addToSet: { readBy: userId },
      $set: {
        isRead: true,
        readAt,
      },
    }
  );

  return result;
};


// DELETE MESSAGE
const deleteMessage = async (messageId, userId) => {
  const message = await Message.findById(messageId);

  if (!message || message.isDeleted) {
    throw createError("Message not found.", 404);
  }

  await checkConversationAccess(message.conversationId, userId);

  // Users can delete only their own messages
  if (message.senderId.toString() !== userId.toString()) {
    throw createError("You can only delete your own messages.", 403);
  }

  // Soft delete instead of permanently removing the message
  message.isDeleted = true;
  message.content = "";
  message.attachments = [];

  await message.save();

  return message;
};

module.exports = {
  createMessage,
  getMessages,
  getMessageById,
  markMessageAsRead,
  markConversationAsRead,
  deleteMessage,
};
