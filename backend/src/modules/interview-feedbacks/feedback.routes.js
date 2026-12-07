
const express = require("express");

const router = express.Router();

const feedbackController = require("./feedback.controller");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  createFeedbackSchema,
  updateFeedbackSchema,
  interviewIdSchema,
  feedbackIdSchema,
} = require("./feedback.validation");

router.use(authenticate);

// Only the assigned interviewer can submit feedback.
router.post(
  "/interviews/:interviewId",
  authorizeRoles("interviewer"),
  validate(interviewIdSchema, "params"),
  validate(createFeedbackSchema),
  feedbackController.createFeedback
);

// Admin, recruiter, and interviewer can view feedback.
// The service checks ownership for recruiters and interviewers.
router.get(
  "/interviews/:interviewId",
  authorizeRoles("admin", "recruiter", "interviewer"),
  validate(interviewIdSchema, "params"),
  feedbackController.getFeedbackByInterview
);

// Get feedback by ID.
router.get(
  "/:feedbackId",
  authorizeRoles("admin", "recruiter", "interviewer"),
  validate(feedbackIdSchema, "params"),
  feedbackController.getFeedbackById
);

// Only the original interviewer can update their feedback.
router.patch(
  "/:feedbackId",
  authorizeRoles("interviewer"),
  validate(feedbackIdSchema, "params"),
  validate(updateFeedbackSchema),
  feedbackController.updateFeedback
);

module.exports = router;
