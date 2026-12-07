
const express = require("express");

const router = express.Router();

const sessionController = require("./session.controller");
const { sessionIdSchema } = require("./session.validation");

// Adjust these import paths/names if your middleware files differ.
const {authenticate} = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");

// All session routes require authentication.
router.use(authenticate);

// GET /api/sessions
router.get("/", sessionController.getMySessions);

// DELETE /api/sessions/:sessionId
router.delete(
  "/:sessionId",
  validate(sessionIdSchema, "params"),
  sessionController.revokeSession
);

// DELETE /api/sessions
router.delete("/", sessionController.revokeOtherSessions);

module.exports = router;
