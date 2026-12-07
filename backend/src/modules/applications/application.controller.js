
const applicationService = require("./application.service");
const asyncHandler = require("../../utils/asyncHandler");

// POST /api/applications/jobs/:jobId
const applyForJob = asyncHandler(async (req, res) => {
  const application = await applicationService.applyForJob(
    req.params.jobId,
    req.user._id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Job application submitted successfully",
    data: application,
  });
});

// GET /api/applications/my-applications
const getMyApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.getMyApplications(
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Your applications fetched successfully",
    data: result.applications,
    pagination: result.pagination,
  });
});

// GET /api/applications/jobs/:jobId
const getJobApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.getJobApplications(
    req.params.jobId,
    req.user,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Job applications fetched successfully",
    data: result.applications,
    pagination: result.pagination,
  });
});

// GET /api/applications/:applicationId
const getApplicationById = asyncHandler(async (req, res) => {
  const application =
    await applicationService.getApplicationById(
      req.params.applicationId,
      req.user
    );

  res.status(200).json({
    success: true,
    message: "Application details fetched successfully",
    data: application,
  });
});

// PATCH /api/applications/:applicationId/status
const updateApplicationStatus = asyncHandler(
  async (req, res) => {
    const application =
      await applicationService.updateApplicationStatus(
        req.params.applicationId,
        req.body,
        req.user
      );

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: application,
    });
  }
);

// PATCH /api/applications/:applicationId/withdraw
const withdrawApplication = asyncHandler(async (req, res) => {
  const application =
    await applicationService.withdrawApplication(
      req.params.applicationId,
      req.user._id
    );

  res.status(200).json({
    success: true,
    message: "Application withdrawn successfully",
    data: application,
  });
});


// GET /api/applications
// Admin/recruiter views all permitted applications.
const getApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.getApplications(
    req.user,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Applications fetched successfully",
    data: result.applications,
    pagination: result.pagination,
  });
});

// PATCH /api/applications/:applicationId/official-message/draft
const saveOfficialMessageDraft = asyncHandler(async (req, res) => {
  const result = await applicationService.saveOfficialMessageDraft(
    req.params.applicationId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Official message draft saved successfully",
    data: result,
  });
});

// POST /api/applications/:applicationId/official-message/send
const sendOfficialMessage = asyncHandler(async (req, res) => {
  const result = await applicationService.sendOfficialMessage(
    req.params.applicationId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Official message sent successfully",
    data: result,
  });
});

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
  getApplications,
  saveOfficialMessageDraft,
  sendOfficialMessage,
};
