
const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const resumeIdSchema = Joi.object({
  resumeId: Joi.string().pattern(objectIdPattern).required(),
});

const getResumesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

const urlSchema = Joi.string().uri().allow("").max(500);

const personalInfoSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().trim().allow("").max(25),
  location: Joi.string().trim().allow("").max(150),
  website: urlSchema,
  linkedInUrl: urlSchema,
  githubUrl: urlSchema,
});

const educationSchema = Joi.object({
  degree: Joi.string().trim().min(1).max(150).required(),

  institution: Joi.string().trim().min(1).max(150).required(),

  fieldOfStudy: Joi.string().trim().allow("").max(150).optional(),

  startYear: Joi.number()
    .integer()
    .min(1900)
    .max(2100)
    .allow(null)
    .optional(),

  endYear: Joi.number()
    .integer()
    .min(1900)
    .max(2100)
    .allow(null)
    .optional(),

  description: Joi.string().trim().allow("").max(1500).optional(),
});

const experienceSchema = Joi.object({
  jobTitle: Joi.string().trim().min(1).max(150).required(),
  company: Joi.string().trim().min(1).max(150).required(),
  location: Joi.string().trim().allow("").max(150),
  employmentType: Joi.string().trim().allow("").max(50),
  startDate: Joi.string().trim().allow("").max(30),
  endDate: Joi.string().trim().allow("").max(30),
  isCurrent: Joi.boolean(),
  description: Joi.string().trim().allow("").max(3000),
});

const projectSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).required(),
  description: Joi.string().trim().allow("").max(3000),
  technologies: Joi.array().items(
    Joi.string().trim().min(1).max(50)
  ).max(30),
  projectUrl: urlSchema,
  startDate: Joi.string().trim().allow("").max(30),
  endDate: Joi.string().trim().allow("").max(30),
});

const certificationSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).required(),
  issuingOrganization: Joi.string().trim().allow("").max(150),
  issueDate: Joi.string().trim().allow("").max(30),
  credentialUrl: urlSchema,
});

const builderDataSchema = Joi.object({
  personalInfo: personalInfoSchema.required(),

  headline: Joi.string().trim().allow("").max(180),
  summary: Joi.string().trim().allow("").max(3000),

  skills: Joi.array()
    .items(Joi.string().trim().min(1).max(60))
    .max(50)
    .default([]),

  education: Joi.array()
    .items(educationSchema)
    .max(15)
    .default([]),

  experience: Joi.array()
    .items(experienceSchema)
    .max(20)
    .default([]),

  projects: Joi.array()
    .items(projectSchema)
    .max(20)
    .default([]),

  certifications: Joi.array()
    .items(certificationSchema)
    .max(20)
    .default([]),
});

const createBuilderSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  builderData: builderDataSchema.required(),
});

const updateBuilderSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100),
  builderData: builderDataSchema,
}).min(1);

module.exports = {
  resumeIdSchema,
  getResumesSchema,
  createBuilderSchema,
  updateBuilderSchema,
};
