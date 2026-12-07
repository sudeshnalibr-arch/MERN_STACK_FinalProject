
const express = require("express");

const router = express.Router();

const mockInterviewResponseController = require(
  "./mock-interview-response.controller"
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
  submitResponseSchema,
} = require("./mock-interview-response.validation");

// All response routes require candidate authentication.
router.use(authenticate);
router.use(authorizeRoles("candidate"));

// Submit or update an answer.
router.post(
  "/:sessionId/responses",
  validate(sessionIdSchema, "params"),
  validate(submitResponseSchema),
  mockInterviewResponseController.submitResponse
);

// Fetch saved answers.
router.get(
  "/:sessionId/responses",
  validate(sessionIdSchema, "params"),
  mockInterviewResponseController.getSessionResponses
);

module.exports = router;
