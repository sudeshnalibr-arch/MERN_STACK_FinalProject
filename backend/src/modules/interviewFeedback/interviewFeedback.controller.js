
const asyncHandler = require("../../utils/asyncHandler");

const interviewFeedbackService = require("./interviewFeedback.service");

// --------------------------------------------------
// Create feedback draft
// POST /api/interview-feedback
// --------------------------------------------------

const createFeedback = asyncHandler(async (req, res) => {
  const feedback = await interviewFeedbackService.createFeedback(
    req.body,
    req.user
  );

  res.status(201).json({
    success: true,
    message: "Interview feedback draft created successfully",
    data: feedback,
  });
});

// --------------------------------------------------
// Update draft feedback
// PATCH /api/interview-feedback/:feedbackId
// --------------------------------------------------

const updateFeedback = asyncHandler(async (req, res) => {
  const feedback = await interviewFeedbackService.updateFeedback(
    req.params.feedbackId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview feedback updated successfully",
    data: feedback,
  });
});

// --------------------------------------------------
// Submit feedback
// PATCH /api/interview-feedback/:feedbackId/submit
// --------------------------------------------------

const submitFeedback = asyncHandler(async (req, res) => {
  const feedback = await interviewFeedbackService.submitFeedback(
    req.params.feedbackId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview feedback submitted successfully",
    data: feedback,
  });
});

// --------------------------------------------------
// Release feedback to candidate
// PATCH /api/interview-feedback/:feedbackId/release
// --------------------------------------------------

const releaseFeedback = asyncHandler(async (req, res) => {
  const feedback = await interviewFeedbackService.releaseFeedback(
    req.params.feedbackId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Candidate feedback released successfully",
    data: {
      _id: feedback._id,
      candidateVisibility: feedback.candidateVisibility,
      releasedAt: feedback.releasedAt,
    },
  });
});

// --------------------------------------------------
// Get feedback by interview ID
// GET /api/interview-feedback/interview/:interviewId
// --------------------------------------------------

const getFeedbackByInterview = asyncHandler(async (req, res) => {
  const feedback =
    await interviewFeedbackService.getFeedbackByInterview(
      req.params.interviewId,
      req.user
    );

  res.status(200).json({
    success: true,
    message: "Interview feedback fetched successfully",
    data: feedback,
  });
});

// --------------------------------------------------
// Get candidate's released feedback
// GET /api/interview-feedback/my-feedback
// --------------------------------------------------

const getCandidateFeedback = asyncHandler(async (req, res) => {
  const feedback =
    await interviewFeedbackService.getCandidateFeedback(req.user);

  res.status(200).json({
    success: true,
    message: "Candidate feedback fetched successfully",
    data: feedback,
  });
});

// --------------------------------------------------
// Get feedback submitted by logged-in interviewer
// GET /api/interview-feedback/my-submissions
// --------------------------------------------------

const getMyFeedback = asyncHandler(async (req, res) => {
  const feedback = await interviewFeedbackService.getMyFeedback(
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Your interview feedback fetched successfully",
    data: feedback,
  });
});

// --------------------------------------------------
// Get feedback for a recruiter's job
// GET /api/interview-feedback/job/:jobId
// --------------------------------------------------

const getRecruiterFeedback = asyncHandler(async (req, res) => {
  const feedback =
    await interviewFeedbackService.getRecruiterFeedback(
      req.params.jobId,
      req.user
    );

  res.status(200).json({
    success: true,
    message: "Job interview feedback fetched successfully",
    data: feedback,
  });
});

module.exports = {
  createFeedback,
  updateFeedback,
  submitFeedback,
  releaseFeedback,
  getFeedbackByInterview,
  getCandidateFeedback,
  getMyFeedback,
  getRecruiterFeedback,
};
