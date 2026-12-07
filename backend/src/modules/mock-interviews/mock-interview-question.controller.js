const mockInterviewQuestionService = require(
  "./mock-interview-question.service"
);

const asyncHandler = require("../../utils/asyncHandler");

// POST /api/mock-interviews/:sessionId/questions
const createQuestions = asyncHandler(async (req, res) => {
  const questions = await mockInterviewQuestionService.createQuestions(
    req.params.sessionId,
    req.user._id,
    req.body.questions
  );

  res.status(201).json({
    success: true,
    message: "Mock interview questions created successfully.",
    data: questions,
  });
});

// GET /api/mock-interviews/:sessionId/questions
const getSessionQuestions = asyncHandler(async (req, res) => {
  const questions = await mockInterviewQuestionService.getSessionQuestions(
    req.params.sessionId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Mock interview questions fetched successfully.",
    data: questions,
  });
});

module.exports = {
  createQuestions,
  getSessionQuestions,
};