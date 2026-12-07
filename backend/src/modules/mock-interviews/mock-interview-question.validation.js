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

// Validate each question.
const questionSchema = Joi.object({
  question: Joi.string().trim().min(5).max(2000).required(),

  type: Joi.string()
    .valid("technical", "behavioral", "mixed")
    .default("technical"),

  difficulty: Joi.string()
    .valid("easy", "medium", "hard")
    .default("medium"),

  expectedAnswer: Joi.string().allow("").max(5000).default(""),

  order: Joi.number().integer().min(1),

  hints: Joi.array()
    .items(Joi.string().trim().max(500))
    .default([]),

  isAIGenerated: Joi.boolean().default(false),
});

// Validate the request body for creating questions.
const createQuestionsSchema = Joi.object({
  questions: Joi.array()
    .items(questionSchema)
    .min(1)
    .max(20)
    .required(),
});

module.exports = {
  sessionIdSchema,
  createQuestionsSchema,
};