
const express = require("express");
const router = express.Router();

const resumeController = require("./resume.controller");

const {
  resumeIdSchema,
  getResumesSchema,
  createBuilderSchema,
  updateBuilderSchema,
} = require("./resume.validation");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const {
  uploadResume: uploadResumeMiddleware,
} = require("../../middleware/upload.middleware");

const asyncHandler = require("../../utils/asyncHandler");

// All resume routes require an authenticated candidate.
router.use(authenticate);
router.use(authorizeRoles("candidate"));

// -------------------------------
// Resume Builder routes
// -------------------------------

// Create builder resume.
router.post(
  "/builder",
  validate(createBuilderSchema, "body"),
  asyncHandler(resumeController.createBuilderResume)
);

// Update builder resume.
router.patch(
  "/builder/:resumeId",
  validate(resumeIdSchema, "params"),
  validate(updateBuilderSchema, "body"),
  asyncHandler(resumeController.updateBuilderResume)
);

// Download builder resume PDF.
router.get(
  "/:resumeId/pdf",
  validate(resumeIdSchema, "params"),
  asyncHandler(resumeController.downloadBuilderPdf)
);

// Set default resume.
router.patch(
  "/:resumeId/default",
  validate(resumeIdSchema, "params"),
  asyncHandler(resumeController.setDefaultResume)
);

// -------------------------------
// Existing resume routes
// -------------------------------

// Upload existing resume.
router.post(
  "/",
  uploadResumeMiddleware.single("resume"),
  asyncHandler(resumeController.uploadResume)
);

// Get all resumes.
router.get(
  "/",
  validate(getResumesSchema, "query"),
  asyncHandler(resumeController.getCandidateResumes)
);

// Get extracted text.
router.get(
  "/:resumeId/text",
  validate(resumeIdSchema, "params"),
  asyncHandler(resumeController.getResumeText)
);

// Get one resume.
router.get(
  "/:resumeId",
  validate(resumeIdSchema, "params"),
  asyncHandler(resumeController.getResumeById)
);

// Delete resume.
router.delete(
  "/:resumeId",
  validate(resumeIdSchema, "params"),
  asyncHandler(resumeController.deleteResume)
);

module.exports = router;
