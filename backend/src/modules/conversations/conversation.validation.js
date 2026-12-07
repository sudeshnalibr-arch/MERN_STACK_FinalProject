const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

// Create a conversation
const createConversationSchema = Joi.object({
  participants: Joi.array()
    .items(Joi.string().pattern(objectIdPattern))
    .min(1)
    .required(),

  type: Joi.string()
    .valid("direct", "group")
    .required(),

  title: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .when("type", {
      is: "group",
      then: Joi.required(),
      otherwise: Joi.optional().allow("", null),
    }),
});

// Conversation ID validation
const conversationIdSchema = Joi.object({
  conversationId: Joi.string()
    .pattern(objectIdPattern)
    .required(),
});

// Pagination and filters
const getConversationsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20),
  type: Joi.string().valid("direct", "group"),
});

// Update conversation title
const updateConversationSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required(),
});

// Add or remove participants
const participantSchema = Joi.object({
  userId: Joi.string()
    .pattern(objectIdPattern)
    .required(),
});

module.exports = {
  createConversationSchema,
  conversationIdSchema,
  getConversationsSchema,
  updateConversationSchema,
  participantSchema,
};