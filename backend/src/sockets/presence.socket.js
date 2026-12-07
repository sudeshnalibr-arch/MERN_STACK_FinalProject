
const { User } = require("../models");
const logger = require("../logger/logger");

// userId => Set of connected socket IDs
const onlineUsers = new Map();

/**
 * Register a user's socket connection.
 */
const handleUserOnline = (io, socket) => {
  const userId = socket.user._id.toString();

  let userSockets = onlineUsers.get(userId);

  if (!userSockets) {
    userSockets = new Set();
    onlineUsers.set(userId, userSockets);
  }

  const wasOffline = userSockets.size === 0;

  userSockets.add(socket.id);

  // Broadcast only when the user becomes online.
  if (wasOffline) {
    io.emit("presence:user-online", {
      userId,
      isOnline: true,
    });
  }

  logger.info("User socket connected", {
    userId,
    socketId: socket.id,
  });
};

/**
 * Remove a user's socket connection.
 */
const handleUserOffline = async (io, socket) => {
  const userId = socket.user._id.toString();
  const userSockets = onlineUsers.get(userId);

  if (!userSockets) return;

  userSockets.delete(socket.id);

  // Keep the user online if another tab/device is connected.
  if (userSockets.size > 0) return;

  onlineUsers.delete(userId);

  const lastSeen = new Date();

  await User.findByIdAndUpdate(userId, {
    lastSeen,
  });

  io.emit("presence:user-offline", {
    userId,
    isOnline: false,
    lastSeen,
  });

  logger.info("User went offline", {
    userId,
    socketId: socket.id,
  });
};

/**
 * Check whether a user is online.
 */
const isUserOnline = (userId) => {
  return onlineUsers.has(userId.toString());
};

/**
 * Get all currently online user IDs.
 */
const getOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};

/**
 * Register presence events.
 */
const registerPresenceEvents = (io, socket) => {
  // Mark the connected user as online.
  handleUserOnline(io, socket);

  // Send the current online users when requested.
  socket.on("presence:get-online-users", () => {
    socket.emit("presence:online-users", {
      userIds: getOnlineUsers(),
    });
  });

  // Mark the user offline when the socket disconnects.
  socket.on("disconnect", () => {
    handleUserOffline(io, socket).catch((error) => {
      logger.error("Presence disconnection error", {
        error: error.message,
        userId: socket.user._id.toString(),
      });
    });
  });
};

// IMPORTANT: Export all three functions.
module.exports = {
  registerPresenceEvents,
  isUserOnline,
  getOnlineUsers,
};
