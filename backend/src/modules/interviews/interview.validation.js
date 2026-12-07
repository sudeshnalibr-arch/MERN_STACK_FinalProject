
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createInterviewSchema = Joi.object({
  applicationId: objectId.required(),

  interviewerId: objectId.required(),

  scheduledAt: Joi.date().iso().greater("now").required(),

  duration: Joi.number()
    .integer()
    .min(15)
    .max(240)
    .default(30),

  interviewType: Joi.string()
    .valid(
      "technical",
      "hr",
      "behavioral",
      "coding",
      "managerial",
      "final"
    )
    .required(),

  meetingLink: Joi.string()
    .uri({ scheme: ["http", "https"] })
    .allow("", null),

  notes: Joi.string()
    .trim()
    .max(3000)
    .allow("", null),
});

const updateInterviewSchema = Joi.object({
  interviewerId: objectId,

  scheduledAt: Joi.date().iso().greater("now"),

  duration: Joi.number().integer().min(15).max(240),

  interviewType: Joi.string().valid(
    "technical",
    "hr",
    "behavioral",
    "coding",
    "managerial",
    "final"
  ),

  meetingLink: Joi.string()
    .uri({ scheme: ["http", "https"] })
    .allow("", null),

  notes: Joi.string().trim().max(3000).allow("", null),

  // status: Joi.string().valid(
  //   "scheduled",
  //   "confirmed",
  //   "completed",
  //   "cancelled"
  // ),
}).min(1);

const interviewIdSchema = Joi.object({
  interviewId: objectId.required(),
});

const getInterviewsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(50).default(10),

  status: Joi.string().valid(
    "scheduled",
    "confirmed",
    "in_progress",
    "completed",
    "cancelled"
  ),

  interviewType: Joi.string().valid(
    "technical",
    "hr",
    "behavioral",
    "coding",
    "managerial",
    "final"
  ),

  from: Joi.date().iso(),

  to: Joi.date().iso(),

  sortOrder: Joi.string().valid("asc", "desc").default("asc"),
});

// Validate interview ID in route params
const officialMessageParamsSchema = Joi.object({
  interviewId: Joi.string()
    .hex()
    .length(24)
    .required(),
});

// Validate official message
const officialMessageBodySchema = Joi.object({
  officialMessage: Joi.string()
    .trim()
    .min(1)
    .max(3000)
    .required(),
});

// Save or update an interview communication draft
const interviewCommunicationDraftSchema = Joi.object({
  subject: Joi.string().trim().min(1).max(200).required(),

  officialMessage: Joi.string()
    .trim()
    .min(1)
    .max(3000)
    .required(),

  messageType: Joi.string()
    .valid(
      "interview_scheduled",
      "interview_rescheduled",
      "interview_cancelled",
      "feedback_released"
    )
    .required(),
});

module.exports = {
  createInterviewSchema,
  updateInterviewSchema,
  interviewIdSchema,
  getInterviewsSchema,
  officialMessageParamsSchema,
  officialMessageBodySchema,
  interviewCommunicationDraftSchema,
};
