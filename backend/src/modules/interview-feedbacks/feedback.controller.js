
const feedbackService = require("./feedback.service");
const asyncHandler = require("../../utils/asyncHandler");

// POST /api/interview-feedback/interviews/:interviewId
const createFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.createFeedback(
    req.params.interviewId,
    req.body,
    req.user
  );

  res.status(201).json({
    success: true,
    message: "Interview feedback submitted successfully",
    data: feedback,
  });
});

// GET /api/interview-feedback/interviews/:interviewId
const getFeedbackByInterview = asyncHandler(async (req, res) => {
  const feedback =
    await feedbackService.getFeedbackByInterview(
      req.params.interviewId,
      req.user
    );

  res.status(200).json({
    success: true,
    message: "Interview feedback fetched successfully",
    data: feedback,
  });
});

// GET /api/interview-feedback/:feedbackId
const getFeedbackById = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.getFeedbackById(
    req.params.feedbackId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Feedback details fetched successfully",
    data: feedback,
  });
});

// PATCH /api/interview-feedback/:feedbackId
const updateFeedback = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.updateFeedback(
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

module.exports = {
  createFeedback,
  getFeedbackByInterview,
  getFeedbackById,
  updateFeedback,
};
