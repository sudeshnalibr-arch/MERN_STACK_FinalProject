const express = require("express");

const router = express.Router();

const { authenticate } = require("../../middleware/auth.middleware");

const validate = require("../../middleware/validate.middleware");

const messageController = require("./message.controller");

const {
  createMessageSchema,
  messageIdSchema,
  conversationIdSchema,
  getMessagesSchema,
} = require("./message.validation");

// All message routes require authentication
router.use(authenticate);

// Send a message
router.post(
  "/",
  validate(createMessageSchema),
  messageController.createMessage
);

// Get messages of a conversation
router.get(
  "/conversation/:conversationId",
  validate(conversationIdSchema, "params"),
  validate(getMessagesSchema, "query"),
  messageController.getMessages
);

// Mark all messages in a conversation as read
router.patch(
  "/conversation/:conversationId/read",
  validate(conversationIdSchema, "params"),
  messageController.markConversationAsRead
);

// Get one message
router.get(
  "/:messageId",
  validate(messageIdSchema, "params"),
  messageController.getMessageById
);

// Mark one message as read
router.patch(
  "/:messageId/read",
  validate(messageIdSchema, "params"),
  messageController.markMessageAsRead
);

// Delete a message
router.delete(
  "/:messageId",
  validate(messageIdSchema, "params"),
  messageController.deleteMessage
);

module.exports = router;