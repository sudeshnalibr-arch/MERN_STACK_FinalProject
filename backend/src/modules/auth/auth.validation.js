const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string().trim().email().lowercase().required(),

  password: Joi.string().min(8).max(128).required(),

  role: Joi.string()
    .valid("candidate", "recruiter", "interviewer")
    .default("candidate"),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),

  password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().optional(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),

  password: Joi.string().min(8).max(128).required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};