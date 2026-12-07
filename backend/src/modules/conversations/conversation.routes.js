const express = require("express");

const router = express.Router();

const { authenticate } = require("../../middleware/auth.middleware");

const validate = require("../../middleware/validate.middleware");

const conversationController = require("./conversation.controller");

const Joi = require("joi");

const {
  createConversationSchema,
  conversationIdSchema,
  getConversationsSchema,
  updateConversationSchema,
  participantSchema,
} = require("./conversation.validation");

// All routes require a logged-in user
router.use(authenticate);

// Create a conversation
router.post(
  "/",
  validate(createConversationSchema),
  conversationController.createConversation
);

// Get logged-in user's conversations
router.get(
  "/",
  validate(getConversationsSchema, "query"),
  conversationController.getMyConversations
);

// Get one conversation
router.get(
  "/:conversationId",
  validate(conversationIdSchema, "params"),
  conversationController.getConversationById
);

// Update group title
router.patch(
  "/:conversationId",
  validate(conversationIdSchema, "params"),
  validate(updateConversationSchema),
  conversationController.updateConversation
);

// Add participant to group
router.post(
  "/:conversationId/participants",
  validate(conversationIdSchema, "params"),
  validate(participantSchema),
  conversationController.addParticipant
);

// Remove participant from group
// REMOVE PARTICIPANT
router.delete(
  "/:conversationId/participants/:userId",
  validate(
    Joi.object({
      conversationId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),

      userId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
    }),
    "params"
  ),
  conversationController.removeParticipant
);

module.exports = router;