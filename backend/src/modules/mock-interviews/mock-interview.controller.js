const mockInterviewService = require("./mock-interview.service");
const asyncHandler = require("../../utils/asyncHandler");
const mockInterviewResponseService = require("./mock-interview-response.service");

// POST /api/mock-interviews
const createMockInterview = asyncHandler(async (req, res) => {
  const session = await mockInterviewService.createMockInterview(
    req.user._id,
    req.body,
  );

  res.status(201).json({
    success: true,
    message: "Mock interview created successfully",
    data: session,
  });
});

// GET /api/mock-interviews
const getMyMockInterviews = asyncHandler(async (req, res) => {
  const result = await mockInterviewService.getMyMockInterviews(
    req.user._id,
    req.query,
  );

  res.status(200).json({
    success: true,
    message: "Mock interviews fetched successfully",
    data: result.sessions,
    pagination: result.pagination,
  });
});

// GET /api/mock-interviews/:sessionId
const getMockInterviewById = asyncHandler(async (req, res) => {
  const session = await mockInterviewService.getMockInterviewById(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Mock interview fetched successfully",
    data: session,
  });
});

// PATCH /api/mock-interviews/:sessionId/start
const startMockInterview = asyncHandler(async (req, res) => {
  const session = await mockInterviewService.startMockInterview(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Mock interview started successfully",
    data: session,
  });
});

// PATCH /api/mock-interviews/:sessionId/complete
const completeMockInterview = asyncHandler(async (req, res) => {
  const session = await mockInterviewService.completeMockInterview(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Mock interview completed successfully",
    data: session,
  });
});

// PATCH /api/mock-interviews/:sessionId/cancel
const cancelMockInterview = asyncHandler(async (req, res) => {
  const session = await mockInterviewService.cancelMockInterview(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Mock interview cancelled successfully",
    data: session,
  });
});

// DELETE /api/mock-interviews/:sessionId
const deleteMockInterview = asyncHandler(async (req, res) => {
  const result = await mockInterviewService.deleteMockInterview(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

// GET /api/mock-interviews/:sessionId/questions
const getMockInterviewQuestions = asyncHandler(async (req, res) => {
  const questions = await mockInterviewService.getMockInterviewQuestions(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Interview questions fetched successfully",
    data: questions,
  });
});

// POST /api/mock-interviews/:sessionId/responses
const submitMockInterviewResponse = asyncHandler(async (req, res) => {
  const response = await mockInterviewResponseService.submitResponse(
    req.params.sessionId,
    req.user._id,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: "Answer submitted and evaluated successfully",
    data: response,
  });
});

// GET /api/mock-interviews/:sessionId/responses
const getMockInterviewResponses = asyncHandler(async (req, res) => {
  const responses = await mockInterviewResponseService.getSessionResponses(
    req.params.sessionId,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: "Interview responses fetched successfully",
    data: responses,
  });
});

module.exports = {
  createMockInterview,
  getMyMockInterviews,
  getMockInterviewById,
  startMockInterview,
  completeMockInterview,
  cancelMockInterview,
  deleteMockInterview,
  getMockInterviewQuestions,
  submitMockInterviewResponse,
  getMockInterviewResponses,
};
