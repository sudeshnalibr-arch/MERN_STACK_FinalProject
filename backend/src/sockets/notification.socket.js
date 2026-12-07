
const logger = require("../logger/logger");

const {
  markAsRead,
} = require("../modules/notifications/notification.service");

/**
 * Send a notification to a user's private socket room.
 */
const emitNotificationToUser = (io, userId, notification) => {
  if (!io || !userId || !notification) {
    throw new Error(
      "Socket server, user ID and notification are required."
    );
  }

  io.to(`user:${userId.toString()}`).emit(
    "notification:new",
    notification
  );
};

/**
 * Register notification socket events.
 */
const registerNotificationEvents = (io, socket) => {
  socket.on("notification:read", async (data, callback) => {
    try {
      const { notificationId } = data || {};

      if (!notificationId) {
        throw new Error("Notification ID is required.");
      }

      const result = await markAsRead(
        notificationId,
        socket.user._id
      );

      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Notification marked as read.",
          data: result,
        });
      }
    } catch (error) {
      logger.error("Socket notification read error", {
        error: error.message,
        userId: socket.user._id.toString(),
      });

      if (typeof callback === "function") {
        callback({
          success: false,
          message:
            error.message || "Unable to mark notification as read.",
        });
      }
    }
  });
};

module.exports = {
  registerNotificationEvents,
  emitNotificationToUser,
};
