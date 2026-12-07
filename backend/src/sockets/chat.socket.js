
const { Conversation } = require("../models");
const logger = require("../logger/logger");
const mongoose = require("mongoose");

const {
  markMessageAsRead,
  markConversationAsRead,
} = require("../modules/messages/message.service");

/**
 * Check whether the authenticated user belongs
 * to an active conversation.
 */
const findUserConversation = async (conversationId, userId) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new Error("Invalid conversation ID.");
  }

  return Conversation.findOne({
    _id: conversationId,
    participants: userId,
    isActive: true,
  });
};

const getRoomName = (conversationId) =>
  `conversation:${conversationId}`;

/**
 * Register chat socket events.
 */
const registerChatEvents = (io, socket) => {
  /**
   * Join a conversation room.
   */
  socket.on("chat:join", async (data, callback) => {
    try {
      const { conversationId } = data || {};

      if (!conversationId) {
        throw new Error("Conversation ID is required.");
      }

      const conversation = await findUserConversation(
        conversationId,
        socket.user._id
      );

      if (!conversation) {
        throw new Error("Conversation not found or access denied.");
      }

      await socket.join(getRoomName(conversationId));

      console.log("User joined conversation:", {
  userId: socket.user._id.toString(),
  conversationId,
  rooms: [...socket.rooms],
});

      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Joined conversation successfully.",
        });
      }
    } catch (error) {
      logger.error("Chat join failed", {
        error: error.message,
        userId: socket.user._id.toString(),
      });

      if (typeof callback === "function") {
        callback({
          success: false,
          message: error.message,
        });
      }
    }
  });

  /**
   * Message persistence is handled by REST:
   * POST /api/messages
   *
   * Keep this acknowledgement to help identify
   * old frontend code still using chat:send.
   */
  socket.on("chat:send", (data, callback) => {
    if (typeof callback === "function") {
      callback({
        success: false,
        message: "Please send messages using POST /api/messages.",
      });
    }
  });

  /**
   * Typing indicator.
   */
  socket.on("chat:typing", async (data) => {
    try {
      const { conversationId } = data || {};

      if (!conversationId) return;

      const conversation = await findUserConversation(
        conversationId,
        socket.user._id
      );

      if (!conversation) return;

      const roomName = getRoomName(conversationId);

      // Only users who joined the room can broadcast typing.
      if (!socket.rooms.has(roomName)) return;

      socket.to(roomName).emit("chat:user-typing", {
        conversationId,
        userId: socket.user._id.toString(),
        isTyping: true,
      });
    } catch (error) {
      logger.error("Chat typing event failed", {
        error: error.message,
        userId: socket.user._id.toString(),
      });
    }
  });

  /**
   * Stop typing indicator.
   */
  socket.on("chat:stop-typing", async (data) => {
    try {
      const { conversationId } = data || {};

      if (!conversationId) return;

      const conversation = await findUserConversation(
        conversationId,
        socket.user._id
      );

      if (!conversation) return;

      const roomName = getRoomName(conversationId);

      if (!socket.rooms.has(roomName)) return;

      socket.to(roomName).emit("chat:user-stop-typing", {
        conversationId,
        userId: socket.user._id.toString(),
        isTyping: false,
      });
    } catch (error) {
      logger.error("Chat stop-typing event failed", {
        error: error.message,
        userId: socket.user._id.toString(),
      });
    }
  });

  /**
   * Mark one message as read.
   */
  socket.on("chat:read", async (data, callback) => {
    try {
      const { messageId } = data || {};

      if (!messageId || !mongoose.isValidObjectId(messageId)) {
        throw new Error("Valid message ID is required.");
      }

      const message = await markMessageAsRead(
        messageId,
        socket.user._id
      );

      const conversationId = message.conversationId.toString();

      const receipt = {
        messageId: message._id.toString(),
        conversationId,
        userId: socket.user._id.toString(),
        readAt: message.readAt,
      };

      io.to(getRoomName(conversationId)).emit(
        "chat:read-receipt",
        receipt
      );

      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Message marked as read.",
          data: receipt,
        });
      }
    } catch (error) {
      logger.error("Chat read receipt failed", {
        error: error.message,
        userId: socket.user._id.toString(),
      });

      if (typeof callback === "function") {
        callback({
          success: false,
          message: error.message,
        });
      }
    }
  });

  /**
   * Mark all messages in a conversation as read.
   */
  socket.on("chat:read-conversation", async (data, callback) => {
    try {
      const { conversationId } = data || {};

      if (!conversationId) {
        throw new Error("Conversation ID is required.");
      }

      await findUserConversation(
        conversationId,
        socket.user._id
      );

      const result = await markConversationAsRead(
        conversationId,
        socket.user._id
      );

      const receipt = {
        conversationId,
        userId: socket.user._id.toString(),
        modifiedCount: result.modifiedCount,
        readAt: new Date(),
      };

      io.to(getRoomName(conversationId)).emit(
        "chat:conversation-read",
        receipt
      );

      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Conversation messages marked as read.",
          data: receipt,
        });
      }
    } catch (error) {
      logger.error("Conversation read event failed", {
        error: error.message,
        userId: socket.user._id.toString(),
      });

      if (typeof callback === "function") {
        callback({
          success: false,
          message: error.message,
        });
      }
    }
  });

  /**
   * Leave a conversation room.
   */
  socket.on("chat:leave", async (data, callback) => {
    try {
      const { conversationId } = data || {};

      if (!conversationId) {
        throw new Error("Conversation ID is required.");
      }

      await findUserConversation(
        conversationId,
        socket.user._id
      );

      await socket.leave(getRoomName(conversationId));

      if (typeof callback === "function") {
        callback({
          success: true,
          message: "Left conversation successfully.",
        });
      }
    } catch (error) {
      if (typeof callback === "function") {
        callback({
          success: false,
          message: error.message,
        });
      }
    }
  });
};

module.exports = {
  registerChatEvents,
};
