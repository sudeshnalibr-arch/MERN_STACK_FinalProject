
const Joi = require("joi");

const objectId = Joi.string()
  .hex()
  .length(24);

const createJobSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150).required(),

  company: Joi.string().trim().min(2).max(150).required(),

  description: Joi.string().trim().min(20).required(),

  location: Joi.string().trim().max(150).allow("", null),

  employmentType: Joi.string()
    .valid("full-time", "part-time", "contract", "internship", "remote")
    .required(),

  experienceLevel: Joi.string()
    .valid("entry", "junior", "mid", "senior", "lead")
    .required(),

  salary: Joi.object({
    min: Joi.number().min(0).allow(null),
    max: Joi.number().min(0).allow(null),
    currency: Joi.string().trim().default("INR"),
  }).default({}),

  skills: Joi.array()
    .items(Joi.string().trim().min(1))
    .default([]),

    experience: Joi.object({
  min: Joi.number().integer().min(0).default(0),
  max: Joi.number().integer().min(0).allow(null),
}),
  requirements: Joi.array()
    .items(Joi.string().trim().min(1))
    .default([]),

  responsibilities: Joi.array()
    .items(Joi.string().trim().min(1))
    .default([]),

  applicationDeadline: Joi.date().iso().allow(null),

  status: Joi.string()
    .valid("draft", "published", "closed")
    .default("draft"),
});

const updateJobSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150),
  company: Joi.string().trim().min(2).max(150),
  description: Joi.string().trim().min(20),
  location: Joi.string().trim().max(150).allow("", null),

  employmentType: Joi.string().valid(
    "full-time",
    "part-time",
    "contract",
    "internship",
    "remote"
  ),

  experienceLevel: Joi.string().valid(
    "entry",
    "junior",
    "mid",
    "senior",
    "lead"
  ),

  salary: Joi.object({
    min: Joi.number().min(0).allow(null),
    max: Joi.number().min(0).allow(null),
    currency: Joi.string().trim(),
  }),

  skills: Joi.array().items(Joi.string().trim().min(1)),

  experience: Joi.object({
  min: Joi.number().integer().min(0).default(0),
  max: Joi.number().integer().min(0).allow(null),
}),

  requirements: Joi.array().items(Joi.string().trim().min(1)),
  responsibilities: Joi.array().items(Joi.string().trim().min(1)),
  applicationDeadline: Joi.date().iso().allow(null),

  status: Joi.string().valid("draft", "published", "closed"),
}).min(1);

const jobIdSchema = Joi.object({
  jobId: objectId.required(),
});

const getJobsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),

  search: Joi.string().trim().allow(""),
  location: Joi.string().trim().allow(""),

  employmentType: Joi.string().valid(
    "full-time",
    "part-time",
    "contract",
    "internship",
    "remote"
  ),

  experienceLevel: Joi.string().valid(
    "entry",
    "junior",
    "mid",
    "senior",
    "lead"
  ),

  skills: Joi.alternatives().try(
    Joi.string().trim(),
    Joi.array().items(Joi.string().trim())
  ),

  sortBy: Joi.string()
    .valid("createdAt", "title", "applicationDeadline")
    .default("createdAt"),

  sortOrder: Joi.string()
    .valid("asc", "desc")
    .default("desc"),
});

module.exports = {
  createJobSchema,
  updateJobSchema,
  jobIdSchema,
  getJobsSchema,
};
