
const interviewService = require("./interview.service");
const asyncHandler = require("../../utils/asyncHandler");

// POST /api/interviews
const createInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.createInterview(
    req.body,
    req.user
  );

  res.status(201).json({
    success: true,
    message: "Interview scheduled successfully",
    data: interview,
  });
});

// GET /api/interviews
const getMyInterviews = asyncHandler(async (req, res) => {
  const result = await interviewService.getMyInterviews(
    req.user,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Interviews fetched successfully",
    data: result.interviews,
    pagination: result.pagination,
  });
});

// GET /api/interviews/:interviewId
const getInterviewById = asyncHandler(async (req, res) => {
  const interview = await interviewService.getInterviewById(
    req.params.interviewId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview details fetched successfully",
    data: interview,
  });
});

// PATCH /api/interviews/:interviewId
const updateInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.updateInterview(
    req.params.interviewId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview updated successfully",
    data: interview,
  });
});

// PATCH /api/interviews/:interviewId/confirm
const confirmInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.confirmInterview(
    req.params.interviewId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview confirmed successfully",
    data: interview,
  });
});

// PATCH /api/interviews/:interviewId/cancel
const cancelInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.cancelInterview(
    req.params.interviewId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview cancelled successfully",
    data: interview,
  });
});

// PATCH /api/interviews/:interviewId/complete
const completeInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.completeInterview(
    req.params.interviewId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview marked as completed",
    data: interview,
  });
});

// Candidate: Get official message
const getCandidateOfficialMessage = asyncHandler(
  async (req, res) => {
    const result =
      await interviewService.getCandidateOfficialMessage(
        req.params.interviewId,
        req.user
      );

    res.status(200).json({
      success: true,
      message: "Official message fetched successfully",
      data: result,
    });
  }
);

// Recruiter/Admin: Send or update official message
const updateOfficialMessage = asyncHandler(
  async (req, res) => {
    const result =
      await interviewService.updateOfficialMessage(
        req.params.interviewId,
        req.body.officialMessage,
        req.user
      );

    res.status(200).json({
      success: true,
      message: "Official message updated successfully",
      data: result,
    });
  }
);

// PATCH /api/interviews/:interviewId/official-message/draft
// Recruiter/Admin: Save official message draft
const saveOfficialMessageDraft = asyncHandler(async (req, res) => {
  const result = await interviewService.saveOfficialMessageDraft(
    req.params.interviewId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview communication draft saved successfully",
    data: result,
  });
});

// POST /api/interviews/:interviewId/official-message/send
// Recruiter/Admin: Send official message
const sendOfficialMessage = asyncHandler(async (req, res) => {
  const result = await interviewService.sendOfficialMessage(
    req.params.interviewId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Interview communication sent successfully",
    data: result,
  });
});

module.exports = {
  createInterview,
  getMyInterviews,
  getInterviewById,
  updateInterview,
  confirmInterview,
  cancelInterview,
  completeInterview,
  getCandidateOfficialMessage,
  updateOfficialMessage,
  saveOfficialMessageDraft,
  sendOfficialMessage,
};
