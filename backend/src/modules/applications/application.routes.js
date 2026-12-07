
const express = require("express");

const router = express.Router();

const applicationController = require("./application.controller");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  createApplicationSchema,
  updateApplicationStatusSchema,
  applicationIdSchema,
  jobIdSchema,
  getApplicationsSchema,
  applicationCommunicationDraftSchema,
} = require("./application.validation");

// All application routes require authentication.
router.use(authenticate);

// Candidate applies for a job.
router.post(
  "/jobs/:jobId",
  authorizeRoles("candidate"),
  validate(jobIdSchema, "params"),
  validate(createApplicationSchema),
  applicationController.applyForJob
);

// Candidate views their applications.
router.get(
  "/my-applications",
  authorizeRoles("candidate"),
  validate(getApplicationsSchema, "query"),
  applicationController.getMyApplications
);

// Recruiter/admin views all applications.
router.get(
  "/",
  authorizeRoles("recruiter", "admin"),
  validate(getApplicationsSchema, "query"),
  applicationController.getApplications
);

// Recruiter/admin views applications for a job.
router.get(
  "/jobs/:jobId",
  authorizeRoles("recruiter", "admin"),
  validate(jobIdSchema, "params"),
  validate(getApplicationsSchema, "query"),
  applicationController.getJobApplications
);

// Candidate/recruiter/admin views one application.
// Service checks whether the user is authorized to view it.
router.get(
  "/:applicationId",
  validate(applicationIdSchema, "params"),
  applicationController.getApplicationById
);

// Recruiter/admin updates application status.
router.patch(
  "/:applicationId/status",
  authorizeRoles("recruiter", "admin"),
  validate(applicationIdSchema, "params"),
  validate(updateApplicationStatusSchema),
  applicationController.updateApplicationStatus
);

// Recruiter saves or updates a selection/rejection message draft.
router.patch(
  "/:applicationId/official-message/draft",
  authorizeRoles("recruiter", "admin"),
  validate(applicationIdSchema, "params"),
  validate(applicationCommunicationDraftSchema),
  applicationController.saveOfficialMessageDraft
);

// Recruiter explicitly sends the selection/rejection message.
router.post(
  "/:applicationId/official-message/send",
  authorizeRoles("recruiter", "admin"),
  validate(applicationIdSchema, "params"),
  applicationController.sendOfficialMessage
);

// Candidate withdraws their own application.
router.patch(
  "/:applicationId/withdraw",
  authorizeRoles("candidate"),
  validate(applicationIdSchema, "params"),
  applicationController.withdrawApplication
);

module.exports = router;
