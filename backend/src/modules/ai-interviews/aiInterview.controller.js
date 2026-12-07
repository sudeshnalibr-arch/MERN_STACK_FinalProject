
const aiInterviewService = require("./aiInterview.service");

const asyncHandler = require("../../utils/asyncHandler");

// POST /api/ai-interviews/start
const startInterview = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.startInterview(
    req.user._id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "AI interview started successfully",
    data: result,
  });
});

// GET /api/ai-interviews/:interviewId/questions
const getInterviewQuestions = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.getInterviewQuestions(
    req.params.interviewId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Interview questions fetched successfully",
    data: result,
  });
});

// POST /api/ai-interviews/:interviewId/answer
const submitAnswer = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.submitAnswer(
    req.params.interviewId,
    req.user._id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Answer submitted and evaluated successfully",
    data: result,
  });
});

// POST /api/ai-interviews/:interviewId/complete
const completeInterview = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.completeInterview(
    req.params.interviewId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Interview completed successfully",
    data: result,
  });
});

// GET /api/ai-interviews/my-interviews
const getMyInterviews = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.getMyInterviews(
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Interview history fetched successfully",
    data: result.interviews,
    pagination: result.pagination,
  });
});

// GET /api/ai-interviews/:interviewId/result
const getInterviewResult = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.getInterviewResult(
    req.params.interviewId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Interview result fetched successfully",
    data: result,
  });
});

// PATCH /api/ai-interviews/:interviewId/cancel
const cancelInterview = asyncHandler(async (req, res) => {
  const result = await aiInterviewService.cancelInterview(
    req.params.interviewId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Interview cancelled successfully",
    data: result,
  });
});

module.exports = {
  startInterview,
  getInterviewQuestions,
  submitAnswer,
  completeInterview,
  getMyInterviews,
  getInterviewResult,
  cancelInterview,
};
