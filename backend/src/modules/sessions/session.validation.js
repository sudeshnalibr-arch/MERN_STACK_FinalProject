
const Joi = require("joi");

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const sessionIdSchema = Joi.object({
  sessionId: Joi.string()
    .pattern(objectIdPattern)
    .required()
    .messages({
      "string.pattern.base": "Invalid session ID",
      "any.required": "Session ID is required",
    }),
});

module.exports = {
  sessionIdSchema,
};
