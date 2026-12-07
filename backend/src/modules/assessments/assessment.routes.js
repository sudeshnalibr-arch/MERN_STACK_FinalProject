
const express = require("express");

const router = express.Router();

const assessmentController = require("./assessment.controller");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  createAssessmentSchema,
  updateAssessmentSchema,
  assessmentIdSchema,
  attemptIdSchema,
  getAssessmentsSchema,
  submitAttemptSchema,
  getAttemptsSchema,
} = require("./assessment.validation");

// All assessment routes require authentication.
router.use(authenticate);

// ======================================
// CANDIDATE ATTEMPT ROUTES
// ======================================

// Candidate views their own attempts.
router.get(
  "/attempts/my-attempts",
  authorizeRoles("candidate"),
  validate(getAttemptsSchema, "query"),
  assessmentController.getMyAttempts
);

// Candidate views their own result.
router.get(
  "/attempts/:attemptId/result",
  authorizeRoles("candidate"),
  validate(attemptIdSchema, "params"),
  assessmentController.getAttemptResult
);

// Candidate submits an assessment.
router.post(
  "/attempts/:attemptId/submit",
  authorizeRoles("candidate"),
  validate(attemptIdSchema, "params"),
  validate(submitAttemptSchema),
  assessmentController.submitAssessment
);

// ======================================
// ASSESSMENT ROUTES
// ======================================

// List assessments.
router.get(
  "/",
  validate(getAssessmentsSchema, "query"),
  assessmentController.getAllAssessments
);

// Create assessment.
router.post(
  "/",
  authorizeRoles("recruiter", "admin"),
  validate(createAssessmentSchema),
  assessmentController.createAssessment
);

// Start assessment.
router.post(
  "/:assessmentId/start",
  authorizeRoles("candidate"),
  validate(assessmentIdSchema, "params"),
  assessmentController.startAssessment
);

// Get assessment details.
router.get(
  "/:assessmentId",
  validate(assessmentIdSchema, "params"),
  assessmentController.getAssessmentById
);

// Update assessment.
router.patch(
  "/:assessmentId",
  authorizeRoles("recruiter", "admin"),
  validate(assessmentIdSchema, "params"),
  validate(updateAssessmentSchema),
  assessmentController.updateAssessment
);

// Delete assessment.
router.delete(
  "/:assessmentId",
  authorizeRoles("recruiter", "admin"),
  validate(assessmentIdSchema, "params"),
  assessmentController.deleteAssessment
);

module.exports = router;
