
const express = require("express");

const router = express.Router();

const mockInterviewController = require("./mock-interview.controller");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  createMockInterviewSchema,
  sessionIdSchema,
  getMockInterviewsSchema,
} = require("./mock-interview.validation");

// All mock interview routes require authentication.
router.use(authenticate);
router.use(authorizeRoles("candidate"));

// Create a mock interview.
router.post(
  "/",
  validate(createMockInterviewSchema),
  mockInterviewController.createMockInterview
);

// Get logged-in candidate's mock interviews.
router.get(
  "/",
  validate(getMockInterviewsSchema, "query"),
  mockInterviewController.getMyMockInterviews
);


// Get questions for one interview.
router.get(
  "/:sessionId/questions",
  validate(sessionIdSchema, "params"),
  mockInterviewController.getMockInterviewQuestions
);

// Submit an answer for evaluation.
router.post(
  "/:sessionId/responses",
  validate(sessionIdSchema, "params"),
  mockInterviewController.submitMockInterviewResponse
);

// Get submitted answers and evaluations.
router.get(
  "/:sessionId/responses",
  validate(sessionIdSchema, "params"),
  mockInterviewController.getMockInterviewResponses
);


// Start an interview.
router.patch(
  "/:sessionId/start",
  validate(sessionIdSchema, "params"),
  mockInterviewController.startMockInterview
);

// Complete an interview.
router.patch(
  "/:sessionId/complete",
  validate(sessionIdSchema, "params"),
  mockInterviewController.completeMockInterview
);

// Cancel an interview.
router.patch(
  "/:sessionId/cancel",
  validate(sessionIdSchema, "params"),
  mockInterviewController.cancelMockInterview
);

// Get one interview.
router.get(
  "/:sessionId",
  validate(sessionIdSchema, "params"),
  mockInterviewController.getMockInterviewById
);

// Delete a scheduled or cancelled interview.
router.delete(
  "/:sessionId",
  validate(sessionIdSchema, "params"),
  mockInterviewController.deleteMockInterview
);

module.exports = router;
