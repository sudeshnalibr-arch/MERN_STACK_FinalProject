
const Joi = require("joi");

const objectId = Joi.string()
  .hex()
  .length(24);

const scoresSchema = Joi.object({
  technicalSkills: Joi.number().min(0).max(10),
  communicationSkills: Joi.number().min(0).max(10),
  problemSolving: Joi.number().min(0).max(10),
  confidence: Joi.number().min(0).max(10),
});

const feedbackSchema = Joi.object({
  interviewId: objectId.required(),

  scores: scoresSchema,

  strengths: Joi.string().trim().max(3000).allow(""),

  weaknesses: Joi.string().trim().max(3000).allow(""),

  improvementSuggestions: Joi.string()
    .trim()
    .max(3000)
    .allow(""),

  internalEvaluation: Joi.object({
    hiringRecommendation: Joi.string().valid(
      "strong-hire",
      "hire",
      "hold",
      "reject"
    ),

    recruiterNotes: Joi.string().trim().max(3000).allow(""),

    internalComments: Joi.string().trim().max(3000).allow(""),
  }),
}).min(2);

const updateFeedbackSchema = Joi.object({
  scores: scoresSchema,

  strengths: Joi.string().trim().max(3000).allow(""),

  weaknesses: Joi.string().trim().max(3000).allow(""),

  improvementSuggestions: Joi.string()
    .trim()
    .max(3000)
    .allow(""),

  internalEvaluation: Joi.object({
    hiringRecommendation: Joi.string().valid(
      "strong-hire",
      "hire",
      "hold",
      "reject"
    ),

    recruiterNotes: Joi.string().trim().max(3000).allow(""),

    internalComments: Joi.string().trim().max(3000).allow(""),
  }),
}).min(1);

const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((item) => item.message),
      });
    }

    req[property] = value;
    next();
  };
};

const validateFeedbackId = validate(
  Joi.object({
    feedbackId: objectId.required(),
  }),
  "params"
);

const validateInterviewId = validate(
  Joi.object({
    interviewId: objectId.required(),
  }),
  "params"
);

const validateJobId = validate(
  Joi.object({
    jobId: objectId.required(),
  }),
  "params"
);

module.exports = {
  validate,
  feedbackSchema,
  updateFeedbackSchema,
  validateFeedbackId,
  validateInterviewId,
  validateJobId,
};
