const socketAuth = require("./socketAuth");

const {
  registerChatEvents,
} = require("./chat.socket");

const {
  registerPresenceEvents,
} = require("./presence.socket");

const {
  registerNotificationEvents,
} = require("./notification.socket");

const logger = require("../logger/logger");

/**
 * Register all Socket.IO handlers.
 */
const registerSocketHandlers = (io) => {
  // Authenticate every incoming socket connection.
  io.use(socketAuth);

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    logger.info("Socket connection established", {
      userId,
      socketId: socket.id,
    });

    // Each user gets a private room for notifications.
    socket.join(`user:${userId}`);

    // Register feature-specific socket handlers.
    registerPresenceEvents(io, socket);
    registerChatEvents(io, socket);
    registerNotificationEvents(io, socket);

    socket.on("disconnect", (reason) => {
      logger.info("Socket disconnected", {
        userId,
        socketId: socket.id,
        reason,
      });
    });
  });

  logger.info("Socket handlers registered successfully");
};

module.exports = {
  registerSocketHandlers,
};