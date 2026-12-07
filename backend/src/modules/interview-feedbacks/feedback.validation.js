
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const scoreSchema = Joi.number()
  .min(0)
  .max(10)
  .required();

const createFeedbackSchema = Joi.object({
  technicalScore: scoreSchema,

  communicationScore: scoreSchema,

  problemSolvingScore: scoreSchema,

  overallScore: scoreSchema,

  strengths: Joi.array()
    .items(Joi.string().trim().min(2).max(300))
    .min(1)
    .required(),

  weaknesses: Joi.array()
    .items(Joi.string().trim().min(2).max(300))
    .default([]),

  comments: Joi.string()
    .trim()
    .max(5000)
    .allow("", null)
    .default(""),

  recommendation: Joi.string()
    .valid("strong-hire", "hire", "hold", "reject")
    .default("hold"),
});

const updateFeedbackSchema = Joi.object({
  technicalScore: Joi.number().min(0).max(10),

  communicationScore: Joi.number().min(0).max(10),

  problemSolvingScore: Joi.number().min(0).max(10),

  overallScore: Joi.number().min(0).max(10),

  strengths: Joi.array()
    .items(Joi.string().trim().min(2).max(300))
    .min(1),

  weaknesses: Joi.array()
    .items(Joi.string().trim().min(2).max(300)),

  comments: Joi.string()
    .trim()
    .max(5000)
    .allow("", null),

  recommendation: Joi.string().valid(
    "strong-hire",
    "hire",
    "hold",
    "reject"
  ),
}).min(1);

const interviewIdSchema = Joi.object({
  interviewId: objectId.required(),
});

const feedbackIdSchema = Joi.object({
  feedbackId: objectId.required(),
});

module.exports = {
  createFeedbackSchema,
  updateFeedbackSchema,
  interviewIdSchema,
  feedbackIdSchema,
};
