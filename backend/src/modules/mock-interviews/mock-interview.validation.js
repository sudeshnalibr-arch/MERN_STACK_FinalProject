
const Joi = require("joi");

const objectId = Joi.string()
  .hex()
  .length(24)
  .messages({
    "string.hex": "Invalid interview session ID.",
    "string.length": "Interview session ID must contain 24 characters.",
  });

// Validation for creating a mock interview.
const createMockInterviewSchema = Joi.object({
  role: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      "string.empty": "Job role is required.",
      "string.min": "Job role must contain at least 2 characters.",
      "string.max": "Job role cannot exceed 100 characters.",
      "any.required": "Job role is required.",
    }),

  experienceLevel: Joi.string()
    .valid("fresher", "junior", "mid", "senior")
    .required()
    .messages({
      "any.only": "Invalid experience level.",
      "any.required": "Experience level is required.",
    }),

  difficulty: Joi.string()
    .valid("easy", "medium", "hard")
    .default("medium"),

  questionType: Joi.string()
    .valid("technical", "behavioral", "mixed")
    .default("mixed"),

  totalQuestions: Joi.number()
    .integer()
    .min(3)
    .max(20)
    .required()
    .messages({
      "number.base": "Total questions must be a number.",
      "number.integer": "Total questions must be an integer.",
      "number.min": "At least 3 questions are required.",
      "number.max": "You can select a maximum of 20 questions.",
      "any.required": "Total questions is required.",
    }),
});

// Validation for session ID in route parameters.
const sessionIdSchema = Joi.object({
  sessionId: objectId.required().messages({
    "any.required": "Interview session ID is required.",
  }),
});

// Validation for retrieving and filtering mock interviews.
const getMockInterviewsSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      "number.base": "Page must be a number.",
      "number.integer": "Page must be an integer.",
      "number.min": "Page must be at least 1.",
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(10)
    .messages({
      "number.base": "Limit must be a number.",
      "number.integer": "Limit must be an integer.",
      "number.min": "Limit must be at least 1.",
      "number.max": "Limit cannot exceed 50.",
    }),

  status: Joi.string().valid(
    "scheduled",
    "in-progress",
    "completed",
    "cancelled"
  ),

  experienceLevel: Joi.string().valid(
    "fresher",
    "junior",
    "mid",
    "senior"
  ),

  difficulty: Joi.string().valid(
    "easy",
    "medium",
    "hard"
  ),

  questionType: Joi.string().valid(
    "technical",
    "behavioral",
    "mixed"
  ),
});

module.exports = {
  createMockInterviewSchema,
  sessionIdSchema,
  getMockInterviewsSchema,
};
