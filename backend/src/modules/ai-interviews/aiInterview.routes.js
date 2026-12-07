
const express = require("express");

const router = express.Router();

const aiInterviewController = require("./aiInterview.controller");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  startInterviewSchema,
  submitAnswerSchema,
  interviewIdSchema,
  interviewListSchema,
} = require("./aiInterview.validation");

// All AI interview routes require authentication.
router.use(authenticate);

// Only candidates can use AI mock interviews.
router.use(authorizeRoles("candidate"));

// Start a new AI interview.
router.post(
  "/start",
  validate(startInterviewSchema),
  aiInterviewController.startInterview
);

// Get candidate's interview history.
router.get(
  "/my-interviews",
  validate(interviewListSchema, "query"),
  aiInterviewController.getMyInterviews
);

// Get questions for an interview.
router.get(
  "/:interviewId/questions",
  validate(interviewIdSchema, "params"),
  aiInterviewController.getInterviewQuestions
);

// Submit an answer.
router.post(
  "/:interviewId/answer",
  validate(interviewIdSchema, "params"),
  validate(submitAnswerSchema),
  aiInterviewController.submitAnswer
);

// Complete an interview.
router.post(
  "/:interviewId/complete",
  validate(interviewIdSchema, "params"),
  aiInterviewController.completeInterview
);

// Get interview results.
router.get(
  "/:interviewId/result",
  validate(interviewIdSchema, "params"),
  aiInterviewController.getInterviewResult
);

// Cancel an interview.
router.patch(
  "/:interviewId/cancel",
  validate(interviewIdSchema, "params"),
  aiInterviewController.cancelInterview
);

module.exports = router;
