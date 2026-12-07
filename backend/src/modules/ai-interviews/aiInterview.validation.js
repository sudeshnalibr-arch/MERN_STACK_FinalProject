
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

// Start a new AI mock interview
const startInterviewSchema = Joi.object({
  role: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required(),

  experienceLevel: Joi.string()
    .valid("fresher", "junior", "mid", "senior")
    .required(),

  difficulty: Joi.string()
    .valid("easy", "medium", "hard")
    .default("medium"),

  totalQuestions: Joi.number()
    .integer()
    .min(3)
    .max(20)
    .default(5),

  questionType: Joi.string()
    .valid("technical", "behavioral", "mixed")
    .default("mixed"),

  skills: Joi.array()
    .items(Joi.string().trim().min(1).max(50))
    .max(20)
    .default([]),
});

// Submit an answer
const submitAnswerSchema = Joi.object({
  questionId: objectId.required(),

  answer: Joi.string()
    .trim()
    .min(2)
    .max(10000)
    .required(),
});

// Validate interview ID
const interviewIdSchema = Joi.object({
  interviewId: objectId.required(),
});

// Pagination
const interviewListSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(50).default(10),

  status: Joi.string().valid(
    "in-progress",
    "completed",
    "cancelled"
  ),
});

module.exports = {
  startInterviewSchema,
  submitAnswerSchema,
  interviewIdSchema,
  interviewListSchema,
};
