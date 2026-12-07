
const express = require("express");

const router = express.Router();

const interviewController = require("./interview.controller");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate= require("../../middleware/validate.middleware");

const {
  createInterviewSchema,
  updateInterviewSchema,
  interviewIdSchema,
  getInterviewsSchema,
  officialMessageParamsSchema,
  officialMessageBodySchema,
   interviewCommunicationDraftSchema,
} = require("./interview.validation");

router.use(authenticate);

// Recruiter/admin schedules an interview.
router.post(
  "/",
  authorizeRoles("recruiter", "admin"),
  validate(createInterviewSchema),
  interviewController.createInterview
);

// Candidate, recruiter, interviewer, or admin views relevant interviews.
router.get(
  "/",
  authorizeRoles("candidate", "recruiter", "interviewer", "admin"),
  validate(getInterviewsSchema, "query"),
  interviewController.getMyInterviews
);

// Candidate can read only their own official message.
router.get(
  "/:interviewId/official-message",
  authorizeRoles("candidate"),
  validate(officialMessageParamsSchema, "params"),
  interviewController.getCandidateOfficialMessage
);

// Recruiter/Admin can send or update the official message.
router.patch(
  "/:interviewId/official-message",
  authorizeRoles("recruiter"),
  validate(officialMessageParamsSchema, "params"),
  validate(officialMessageBodySchema),
  interviewController.updateOfficialMessage
);

// Recruiter saves or updates an interview communication draft.
router.patch(
  "/:interviewId/official-message/draft",
  authorizeRoles("recruiter", "admin"),
  validate(interviewIdSchema, "params"),
  validate(interviewCommunicationDraftSchema),
  interviewController.saveOfficialMessageDraft
);

// Recruiter explicitly sends the interview communication.
router.post(
  "/:interviewId/official-message/send",
  authorizeRoles("recruiter", "admin"),
  validate(interviewIdSchema, "params"),
  interviewController.sendOfficialMessage
);

// Get one interview.
router.get(
  "/:interviewId",
  authorizeRoles("candidate", "recruiter", "interviewer", "admin"),
  validate(interviewIdSchema, "params"),
  interviewController.getInterviewById
);

// Update interview details.
router.patch(
  "/:interviewId",
  authorizeRoles("recruiter", "admin"),
  validate(interviewIdSchema, "params"),
  validate(updateInterviewSchema),
  interviewController.updateInterview
);

// Candidate/interviewer confirms an interview.
router.patch(
  "/:interviewId/confirm",
  authorizeRoles("candidate", "interviewer"),
  validate(interviewIdSchema, "params"),
  interviewController.confirmInterview
);

// Creator/admin cancels an interview.
router.patch(
  "/:interviewId/cancel",
  authorizeRoles("recruiter", "admin"),
  validate(interviewIdSchema, "params"),
  interviewController.cancelInterview
);

// Interviewer, creator, or admin completes an interview.
router.patch(
  "/:interviewId/complete",
  authorizeRoles("interviewer"),
  validate(interviewIdSchema, "params"),
  interviewController.completeInterview
);

module.exports = router;
