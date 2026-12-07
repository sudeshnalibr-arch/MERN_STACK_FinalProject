
const mockInterviewResponseService = require(
  "./mock-interview-response.service"
);

const asyncHandler = require("../../utils/asyncHandler");

// POST /api/mock-interviews/:sessionId/responses
const submitResponse = asyncHandler(async (req, res) => {
  const response = await mockInterviewResponseService.submitResponse(
    req.params.sessionId,
    req.user._id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Interview answer saved successfully.",
    data: response,
  });
});

// GET /api/mock-interviews/:sessionId/responses
const getSessionResponses = asyncHandler(async (req, res) => {
  const responses = await mockInterviewResponseService.getSessionResponses(
    req.params.sessionId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Interview answers fetched successfully.",
    data: responses,
  });
});

module.exports = {
  submitResponse,
  getSessionResponses,
};
