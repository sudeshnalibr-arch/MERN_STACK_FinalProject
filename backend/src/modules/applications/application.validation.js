
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const createApplicationSchema = Joi.object({
  resumeId: objectId.allow(null),

  coverLetter: Joi.string()
    .trim()
    .max(5000)
    .allow("", null),
});

const updateApplicationStatusSchema = Joi.object({
  status: Joi.string()
    .valid(
      "reviewing",
      "shortlisted",
      "interview",
      "rejected",
      "accepted"
    )
    .required(),

  recruiterNotes: Joi.string()
    .trim()
    .max(3000)
    .allow("", null),
});

const applicationIdSchema = Joi.object({
  applicationId: objectId.required(),
});

const jobIdSchema = Joi.object({
  jobId: objectId.required(),
});

const getApplicationsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(50).default(10),

  status: Joi.string().valid(
    "applied",
    "reviewing",
    "shortlisted",
    "interview",
    "rejected",
    "accepted",
    "withdrawn"
  ),

  search: Joi.string().trim().allow(""),
});

// Save or update an application decision communication draft
const applicationCommunicationDraftSchema = Joi.object({
  subject: Joi.string().trim().min(1).max(200).required(),

  officialMessage: Joi.string()
    .trim()
    .min(1)
    .max(3000)
    .required(),

  messageType: Joi.string()
    .valid("candidate_selected", "candidate_rejected")
    .required(),
});

module.exports = {
  createApplicationSchema,
  updateApplicationStatusSchema,
  applicationIdSchema,
  jobIdSchema,
  getApplicationsSchema,
  applicationCommunicationDraftSchema,
};
