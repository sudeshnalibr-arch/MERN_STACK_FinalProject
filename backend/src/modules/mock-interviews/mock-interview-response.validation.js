
const Joi = require("joi");

// Validate session ID in URL parameters.
const sessionIdSchema = Joi.object({
  sessionId: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "string.hex": "Invalid mock interview session ID.",
      "string.length": "Session ID must be 24 characters long.",
    }),
});

// Validate the answer submission.
const submitResponseSchema = Joi.object({
  questionId: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "string.hex": "Invalid question ID.",
      "string.length": "Question ID must be 24 characters long.",
    }),

  answer: Joi.string()
    .trim()
    .min(1)
    .max(10000)
    .required()
    .messages({
      "string.empty": "Answer cannot be empty.",
      "string.max": "Answer cannot exceed 10000 characters.",
    }),
});

module.exports = {
  sessionIdSchema,
  submitResponseSchema,
};
