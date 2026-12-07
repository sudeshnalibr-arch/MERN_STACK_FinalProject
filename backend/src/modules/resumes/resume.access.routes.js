
const express = require("express");

const router = express.Router();

const { authenticate } = require("../../middleware/auth.middleware");
const { authorizeRoles } = require("../../middleware/role.middleware")

const {
  getResumeLibraryController,
  getResumeLibraryDetailsController,
  downloadResumeController,
} = require("../resumes/resume.access.controller");

router.use(authenticate);

// Only admins and recruiters can access the Resume Library.
router.use(authorizeRoles("admin", "recruiter"));

router.get("/", getResumeLibraryController);

router.get("/:resumeId", getResumeLibraryDetailsController);

router.get("/:resumeId/download", downloadResumeController);

module.exports = router;
