const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

// Create message
const createMessageSchema = Joi.object({
  conversationId: Joi.string()
    .pattern(objectIdPattern)
    .required(),

  content: Joi.string()
    .trim()
    .max(5000)
    .when("messageType", {
      is: "text",
      then: Joi.required(),
      otherwise: Joi.optional().allow(""),
    }),

  messageType: Joi.string()
    .valid("text", "image", "file")
    .default("text"),

  attachments: Joi.array()
    .items(
      Joi.object({
        url: Joi.string().uri().required(),
        publicId: Joi.string().optional(),
        fileName: Joi.string().max(255).optional(),
        mimeType: Joi.string().optional(),
        size: Joi.number().positive().optional(),
      })
    )
    .max(5)
    .default([]),
}).custom((value, helpers) => {
  if (
    value.messageType !== "text" &&
    (!value.attachments || value.attachments.length === 0)
  ) {
    return helpers.error("any.invalid");
  }

  return value;
}, "message content and attachment validation");

// Message ID
const messageIdSchema = Joi.object({
  messageId: Joi.string()
    .pattern(objectIdPattern)
    .required(),
});

// Conversation ID
const conversationIdSchema = Joi.object({
  conversationId: Joi.string()
    .pattern(objectIdPattern)
    .required(),
});

// Message pagination
const getMessagesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(30),

  before: Joi.date().iso().optional(),
});

module.exports = {
  createMessageSchema,
  messageIdSchema,
  conversationIdSchema,
  getMessagesSchema,
};