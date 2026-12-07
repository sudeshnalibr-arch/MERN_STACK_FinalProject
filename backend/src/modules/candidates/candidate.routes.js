const express = require("express");

const router = express.Router();

const candidateController = require("./candidate.controller");

const {
  updateCandidateProfileSchema,
  candidateIdSchema,
  candidateListSchema,
} = require("./candidate.validation");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const asyncHandler = require("../../utils/asyncHandler");

// All candidate routes require authentication.
router.use(authenticate);

// Candidate: Create own profile.
router.post(
  "/profile",
  authorizeRoles("candidate"),
  asyncHandler(candidateController.createCandidateProfile)
);

// Candidate: Get own profile.
router.get(
  "/profile/me",
  authorizeRoles("candidate"),
  asyncHandler(candidateController.getMyProfile)
);

// Candidate: Update own profile.
router.patch(
  "/profile/me",
  authorizeRoles("candidate"),
  validate(updateCandidateProfileSchema),
  asyncHandler(candidateController.updateCandidateProfile)
);

// Recruiter, interviewer or admin: Get all candidates.
router.get(
  "/",
  authorizeRoles("recruiter", "interviewer", "admin"),
  validate(candidateListSchema, "query"),
  asyncHandler(candidateController.getAllCandidates)
);

// Recruiter, interviewer or admin: Get candidate by ID.
router.get(
  "/:userId",
  authorizeRoles("recruiter", "interviewer", "admin"),
  validate(candidateIdSchema, "params"),
  asyncHandler(candidateController.getCandidateById)
);

module.exports = router;