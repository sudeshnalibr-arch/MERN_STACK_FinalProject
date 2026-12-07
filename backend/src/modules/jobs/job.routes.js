
const express = require("express");

const router = express.Router();

const jobController = require("./job.controller");

const { authenticate } = require("../../middleware/auth.middleware");
const { authorizeRoles } = require("../../middleware/role.middleware");
const validate = require("../../middleware/validate.middleware");

const {
  createJobSchema,
  updateJobSchema,
  jobIdSchema,
  getJobsSchema,
} = require("./job.validation");

// All job routes require authentication.
router.use(authenticate);

// Get all published jobs for candidates and all jobs for recruiters/admins.
router.get(
  "/",
  validate(getJobsSchema, "query"),
  jobController.getAllJobs
);

// Get jobs created by the logged-in recruiter/admin.
router.get(
  "/my-jobs",
  authorizeRoles("recruiter", "admin"),
  validate(getJobsSchema, "query"),
  jobController.getMyJobs
);

// Create a job.
router.post(
  "/",
  authorizeRoles("recruiter", "admin"),
  validate(createJobSchema),
  jobController.createJob
);

// Get one job.
router.get(
  "/:jobId",
  validate(jobIdSchema, "params"),
  jobController.getJobById
);

// Update a job.
router.patch(
  "/:jobId",
  authorizeRoles("recruiter", "admin"),
  validate(jobIdSchema, "params"),
  validate(updateJobSchema),
  jobController.updateJob
);

// Delete a job.
router.delete(
  "/:jobId",
  authorizeRoles("recruiter", "admin"),
  validate(jobIdSchema, "params"),
  jobController.deleteJob
);

module.exports = router;
