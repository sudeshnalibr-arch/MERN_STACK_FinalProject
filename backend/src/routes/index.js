const express = require("express");

const router = express.Router();

// Import all module routes
const authRoutes = require("../modules/auth/auth.routes");
const userRoutes = require("../modules/users/user.routes");
const candidateRoutes = require("../modules/candidates/candidate.routes");
const resumeRoutes = require("../modules/resumes/resume.routes");
const jobRoutes = require("../modules/jobs/job.routes");
const applicationRoutes = require("../modules/applications/application.routes");
const aiInterviewRoutes = require("../modules/ai-interviews/aiInterview.routes");
const assessmentRoutes = require("../modules/assessments/assessment.routes");
const interviewRoutes = require("../modules/interviews/interview.routes");
const feedbackRoutes = require("../modules/interview-feedbacks/feedback.routes");

const conversationRoutes = require("../modules/conversations/conversation.routes");
const messageRoutes = require("../modules/messages/message.routes");
const notificationRoutes = require("../modules/notifications/notification.routes");
const dashboardRoutes = require("../modules/dashboard/dashboard.routes");
const mockInterviewRoutes = require("../modules/mock-interviews/mock-interview.routes");

// New Mock Interview question and response routes
const mockInterviewQuestionRoutes = require("../modules/mock-interviews/mock-interview-question.routes");
const mockInterviewResponseRoutes = require("../modules/mock-interviews/mock-interview-response.routes");

//New InterviewFeedback routes
const interviewFeedbackRoutes = require("../modules/interviewFeedback/interviewFeedback.routes")

// Existing session and resume access routes
const sessionRoutes = require("../modules/sessions/session.routes");
const resumeAccessRoutes = require("../modules/resumes/resume.access.routes");

// Register all routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/candidates", candidateRoutes);
router.use("/resumes", resumeRoutes);
router.use("/jobs", jobRoutes);
router.use("/applications", applicationRoutes);
router.use("/ai-interviews", aiInterviewRoutes);
router.use("/assessments", assessmentRoutes);
router.use("/interviews", interviewRoutes);
router.use("/interview-feedback", feedbackRoutes);
router.use("/conversations", conversationRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);
router.use("/dashboard", dashboardRoutes);

router.use("/mock-interviews", mockInterviewRoutes);

router.use("/mock-interviews", mockInterviewQuestionRoutes);
router.use("/mock-interviews", mockInterviewResponseRoutes);

router.use("/interviewFeedback", interviewFeedbackRoutes)

router.use("/sessions", sessionRoutes);
router.use("/resume-library", resumeAccessRoutes);

module.exports = router;
