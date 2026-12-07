
const notificationService = require("./notification.service");
const Notification = require("../../models/Notification");

const getUserId = (req) => req.user._id;

// Create test notification
const createTestNotification = async (req, res, next) => {
  try {
    const notification = await notificationService.createNotification({
      recipientId: req.user._id,
      type: "message",
      title: "Test Notification",
      message: "Your TalentAI real-time notification system is working!",
    });

    return res.status(201).json({
      success: true,
      message: "Test notification created successfully",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

const getMyNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getMyNotifications(
      getUserId(req),
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Notifications fetched successfully.",
      data: result.notifications,
      unreadCount: result.unreadCount,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const unreadCount = await notificationService.getUnreadCount(
      getUserId(req)
    );

    return res.status(200).json({
      success: true,
      message: "Unread notification count fetched successfully.",
      data: { unreadCount },
    });
  } catch (error) {
    next(error);
  }
};

const getNotificationById = async (req, res, next) => {
  try {
    const notification = await notificationService.getNotificationById(
      req.params.notificationId,
      getUserId(req)
    );

    return res.status(200).json({
      success: true,
      message: "Notification fetched successfully.",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const result = await notificationService.markAsRead(
      req.params.notificationId,
      getUserId(req)
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    const result = await notificationService.markAllAsRead(getUserId(req));

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const notification = await notificationService.deleteNotification(
      req.params.notificationId,
      getUserId(req)
    );

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

const deleteReadNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.deleteReadNotifications(
      getUserId(req)
    );

    return res.status(200).json({
      success: true,
      message: "Read notifications deleted successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getNotificationPreferences = async (req, res, next) => {
  try {
    const preferences =
      await notificationService.getNotificationPreferences(getUserId(req));

    return res.status(200).json({
      success: true,
      message: "Notification preferences fetched successfully.",
      data: preferences,
    });
  } catch (error) {
    next(error);
  }
};

const updateNotificationPreferences = async (req, res, next) => {
  try {
    const preferences =
      await notificationService.updateNotificationPreferences(
        getUserId(req),
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Notification preferences updated successfully.",
      data: preferences,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTestNotification,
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
