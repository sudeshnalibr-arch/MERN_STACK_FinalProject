
const express = require("express");

const router = express.Router();

const { authenticate } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");

const notificationController = require("./notification.controller");
const {
  notificationIdSchema,
  getNotificationsSchema,
  updateNotificationPreferencesSchema,
} = require("./notification.validation");

router.use(authenticate);

// Create a test notification for the logged-in user
if (process.env.NODE_ENV !== "production") {
  router.post(
    "/test",
    notificationController.createTestNotification
  );
}

// List and unread count
router.get(
  "/",
  validate(getNotificationsSchema, "query"),
  notificationController.getMyNotifications
);

router.get(
  "/unread-count",
  notificationController.getUnreadCount
);

// Read operations
router.patch(
  "/read-all",
  notificationController.markAllAsRead
);

router.patch(
  "/:notificationId/read",
  validate(notificationIdSchema, "params"),
  notificationController.markAsRead
);

// Preferences
router.get(
  "/preferences",
  validate(updateNotificationPreferencesSchema, "body"),
  notificationController.getNotificationPreferences
);

router.patch(
  "/preferences",
  validate(updateNotificationPreferencesSchema, "body"),
  notificationController.updateNotificationPreferences
);

// Delete operations
router.delete(
  "/read",
  notificationController.deleteReadNotifications
);

router.delete(
  "/:notificationId",
  validate(notificationIdSchema, "params"),
  notificationController.deleteNotification
);

// Single notification detail - keep after static routes.
router.get(
  "/:notificationId",
  validate(notificationIdSchema, "params"),
  notificationController.getNotificationById
);

module.exports = router;
