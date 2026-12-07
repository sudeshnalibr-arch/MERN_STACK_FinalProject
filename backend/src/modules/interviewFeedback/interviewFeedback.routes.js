
const express = require("express");

const router = express.Router();

const interviewFeedbackController = require("./interviewFeedback.controller");

const {
  validate,
  feedbackSchema,
  updateFeedbackSchema,
  validateFeedbackId,
  validateInterviewId,
  validateJobId,
} = require("./interviewFeedback.validation");

// Change these imports to match your existing middleware filenames
const {
  authenticate,
} = require("../../middleware/auth.middleware");

const { authorizeRoles } = require("../../middleware/role.middleware")

// All feedback routes require authentication.
router.use(authenticate);

// --------------------------------------------------
// Create feedback draft
// Interviewer or admin
// --------------------------------------------------

router.post(
  "/",
  authorizeRoles("interviewer", "admin"),
  validate(feedbackSchema),
  interviewFeedbackController.createFeedback
);

// --------------------------------------------------
// Get logged-in user's feedback
// --------------------------------------------------

router.get(
  "/my-feedback",
  authorizeRoles("candidate"),
  interviewFeedbackController.getCandidateFeedback
);

router.get(
  "/my-submissions",
  authorizeRoles("interviewer", "admin"),
  interviewFeedbackController.getMyFeedback
);

// --------------------------------------------------
// Get feedback by interview
// Admin, recruiter, interviewer or candidate
// Service checks ownership and visibility.
// --------------------------------------------------

router.get(
  "/interview/:interviewId",
  authorizeRoles("admin", "recruiter", "interviewer", "candidate"),
  validateInterviewId,
  interviewFeedbackController.getFeedbackByInterview
);

// --------------------------------------------------
// Get feedback for a recruiter's job
// Recruiter or admin
// --------------------------------------------------

router.get(
  "/job/:jobId",
  authorizeRoles("recruiter", "admin"),
  validateJobId,
  interviewFeedbackController.getRecruiterFeedback
);

// --------------------------------------------------
// Update feedback draft
// Interviewer or admin
// --------------------------------------------------

router.patch(
  "/:feedbackId",
  authorizeRoles("interviewer", "admin", "recruiter"),
  validateFeedbackId,
  validate(updateFeedbackSchema),
  interviewFeedbackController.updateFeedback
);

// --------------------------------------------------
// Submit feedback
// Interviewer or admin
// --------------------------------------------------

router.patch(
  "/:feedbackId/submit",
  authorizeRoles("interviewer", "admin"),
  validateFeedbackId,
  interviewFeedbackController.submitFeedback
);

// --------------------------------------------------
// Release candidate-visible feedback
// Recruiter or admin
// --------------------------------------------------

router.patch(
  "/:feedbackId/release",
  authorizeRoles("recruiter", "admin"),
  validateFeedbackId,
  interviewFeedbackController.releaseFeedback
);

module.exports = router;
