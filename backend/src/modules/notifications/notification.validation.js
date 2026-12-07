
const Joi = require("joi");

const notificationIdSchema = Joi.object({
  notificationId: Joi.string()
    .hex()
    .length(24)
    .required(),
});

const getNotificationsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  isRead: Joi.boolean(),
  type: Joi.string().valid(
    "application",
    "interview",
    "message",
    "assessment",
    "job",
    "system"
  ),
});

const updateNotificationPreferencesSchema = Joi.object({
  email: Joi.boolean(),
  interview: Joi.boolean(),
  application: Joi.boolean(),
  platform: Joi.boolean(),
}).min(1);

module.exports = {
  notificationIdSchema,
  getNotificationsSchema,
  updateNotificationPreferencesSchema,
};
