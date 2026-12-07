const express = require("express");

const router = express.Router();

const mockInterviewQuestionController = require(
  "./mock-interview-question.controller"
);

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  sessionIdSchema,
  createQuestionsSchema,
} = require("./mock-interview-question.validation");

// All question routes require candidate authentication.
router.use(authenticate);
router.use(authorizeRoles("candidate"));

// Create questions for a session.
router.post(
  "/:sessionId/questions",
  validate(sessionIdSchema, "params"),
  validate(createQuestionsSchema),
  mockInterviewQuestionController.createQuestions
);

// Fetch questions for a session.
router.get(
  "/:sessionId/questions",
  validate(sessionIdSchema, "params"),
  mockInterviewQuestionController.getSessionQuestions
);

module.exports = router;