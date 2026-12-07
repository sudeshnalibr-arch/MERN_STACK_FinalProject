const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const getUsersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  role: Joi.string().valid(
    "candidate",
    "recruiter",
    "interviewer",
    "admin"
  ),

  search: Joi.string().trim().max(100).allow(""),
});

const userIdSchema = Joi.object({
  userId: Joi.string().pattern(objectIdPattern).required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),

  phone: Joi.string().trim().max(20).allow("", null),

  profileImage: Joi.string().uri().allow("", null),
}).min(1);

const updateUserStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

const updateUserRoleSchema = Joi.object({
  role: Joi.string().valid(
    "candidate",
    "recruiter",
    "interviewer",
    "admin"
  ).required(),
});

module.exports = {
  getUsersSchema,
  userIdSchema,
  updateUserSchema,
  updateUserStatusSchema,
  updateUserRoleSchema,
};