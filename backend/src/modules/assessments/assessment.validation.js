
const Joi = require("joi");

const objectId = Joi.string().hex().length(24);

const questionSchema = Joi.object({
  question: Joi.string().trim().min(5).required(),

  questionType: Joi.string()
    .valid(
      "mcq",
      "multiple-select",
      "true-false",
      "descriptive",
      "coding"
    )
    .required(),

  options: Joi.array()
    .items(
      Joi.object({
        text: Joi.string().trim().required(),
      })
    )
    .default([]),

  correctAnswers: Joi.array()
    .items(Joi.string().trim())
    .default([]),

  explanation: Joi.string().trim().allow(""),

  marks: Joi.number().min(0.5).required(),

  difficulty: Joi.string()
    .valid("easy", "medium", "hard")
    .default("medium"),

  order: Joi.number().integer().min(1),
});

const createAssessmentSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150).required(),

  description: Joi.string().trim().min(10).required(),

  category: Joi.string()
    .valid(
      "technical",
      "aptitude",
      "coding",
      "communication",
      "general"
    )
    .required(),

  difficulty: Joi.string()
    .valid("easy", "medium", "hard")
    .required(),

  duration: Joi.number().integer().min(1).max(300).required(),

  passingMarks: Joi.number().min(0).required(),

  isPublished: Joi.boolean().default(false),

  startDate: Joi.date().iso().allow(null),

  endDate: Joi.date().iso().allow(null),

  questions: Joi.array()
    .items(questionSchema)
    .min(1)
    .required(),
});

const updateAssessmentSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150),

  description: Joi.string().trim().min(10),

  category: Joi.string().valid(
    "technical",
    "aptitude",
    "coding",
    "communication",
    "general"
  ),

  difficulty: Joi.string().valid("easy", "medium", "hard"),

  duration: Joi.number().integer().min(1).max(300),

  passingMarks: Joi.number().min(0),

  isPublished: Joi.boolean(),

  startDate: Joi.date().iso().allow(null),

  endDate: Joi.date().iso().allow(null),

  questions: Joi.array()
    .items(questionSchema)
    .min(1),
}).min(1);

const assessmentIdSchema = Joi.object({
  assessmentId: objectId.required(),
});

const attemptIdSchema = Joi.object({
  attemptId: objectId.required(),
});

const getAssessmentsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(50).default(10),

  category: Joi.string().valid(
    "technical",
    "aptitude",
    "coding",
    "communication",
    "general"
  ),

  difficulty: Joi.string().valid("easy", "medium", "hard"),

  search: Joi.string().trim().allow(""),

  isPublished: Joi.boolean(),
});

const submitAttemptSchema = Joi.object({
  answers: Joi.array()
    .items(
      Joi.object({
        questionId: objectId.required(),

        selectedAnswers: Joi.array()
          .items(Joi.string().trim())
          .default([]),

        writtenAnswer: Joi.string()
          .allow("")
          .max(20000)
          .default(""),
      })
    )
    .required(),
});

const getAttemptsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(50).default(10),

  status: Joi.string().valid(
    "in-progress",
    "submitted",
    "evaluated",
    "abandoned"
  ),
});

module.exports = {
  questionSchema,
  createAssessmentSchema,
  updateAssessmentSchema,
  assessmentIdSchema,
  attemptIdSchema,
  getAssessmentsSchema,
  submitAttemptSchema,
  getAttemptsSchema,
};
