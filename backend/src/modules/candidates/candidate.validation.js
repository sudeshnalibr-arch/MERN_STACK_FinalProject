const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const updateCandidateProfileSchema = Joi.object({
  headline: Joi.string().trim().max(150).allow(""),

  summary: Joi.string().trim().max(3000).allow(""),

  skills: Joi.array()
    .items(Joi.string().trim().min(1).max(50))
    .max(50),

  experienceYears: Joi.number().min(0).max(60),

  education: Joi.array().items(
    Joi.object({
      degree: Joi.string().trim().max(150).required(),

      institution: Joi.string().trim().max(200).required(),

      fieldOfStudy: Joi.string().trim().max(150).allow(""),

      startYear: Joi.number().integer().min(1950).max(2100),

      endYear: Joi.number().integer().min(1950).max(2100).allow(null),
    })
  ).max(20),

  currentLocation: Joi.string().trim().max(150).allow(""),

  preferredJobRoles: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20),

  portfolioUrl: Joi.string().uri().allow(""),

  linkedInUrl: Joi.string().uri().allow(""),

  githubUrl: Joi.string().uri().allow(""),
}).min(1);

const candidateIdSchema = Joi.object({
  userId: Joi.string().pattern(objectIdPattern).required(),
});

const candidateListSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  skill: Joi.string().trim().max(50),

  location: Joi.string().trim().max(150),
});

module.exports = {
  updateCandidateProfileSchema,
  candidateIdSchema,
  candidateListSchema,
};