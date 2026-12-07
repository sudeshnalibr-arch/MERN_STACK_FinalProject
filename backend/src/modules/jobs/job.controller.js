
const jobService = require("./job.service");
const asyncHandler = require("../../utils/asyncHandler");

// POST /api/jobs
const createJob = asyncHandler(async (req, res) => {
  const job = await jobService.createJob(
    req.body,
    req.user._id
  );

  res.status(201).json({
    success: true,
    message: "Job created successfully",
    data: job,
  });
});

// GET /api/jobs
const getAllJobs = asyncHandler(async (req, res) => {
  const result = await jobService.getAllJobs(
    req.query,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Jobs fetched successfully",
    data: result.jobs,
    pagination: result.pagination,
  });
});

// GET /api/jobs/my-jobs
const getMyJobs = asyncHandler(async (req, res) => {
  const result = await jobService.getMyJobs(
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Your jobs fetched successfully",
    data: result.jobs,
    pagination: result.pagination,
  });
});

// GET /api/jobs/:jobId
const getJobById = asyncHandler(async (req, res) => {
  const job = await jobService.getJobById(
    req.params.jobId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Job details fetched successfully",
    data: job,
  });
});

// PATCH /api/jobs/:jobId
const updateJob = asyncHandler(async (req, res) => {
  const job = await jobService.updateJob(
    req.params.jobId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Job updated successfully",
    data: job,
  });
});

// DELETE /api/jobs/:jobId
const deleteJob = asyncHandler(async (req, res) => {
  const result = await jobService.deleteJob(
    req.params.jobId,
    req.user
  );

  res.status(200).json({
    success: true,
    ...result,
  });
});

module.exports = {
  createJob,
  getAllJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob,
};
