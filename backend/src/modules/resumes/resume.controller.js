
const resumeService = require("./resume.service");

/**
 * Upload existing resume.
 */
const uploadResume = async (req, res) => {
  const resume = await resumeService.uploadCandidateResume(
    req.user._id,
    req.file
  );

  res.status(201).json({
    success: true,
    message: "Resume uploaded and parsed successfully",
    data: resume,
  });
};

/**
 * Get all resumes.
 */
const getCandidateResumes = async (req, res) => {
  const result = await resumeService.getCandidateResumes(
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Resumes retrieved successfully",
    data: result.resumes,
    pagination: result.pagination,
  });
};

/**
 * Get resume by ID.
 */
const getResumeById = async (req, res) => {
  const resume = await resumeService.getResumeById(
    req.user._id,
    req.params.resumeId
  );

  res.status(200).json({
    success: true,
    message: "Resume retrieved successfully",
    data: resume,
  });
};

/**
 * Get extracted text.
 */
const getResumeText = async (req, res) => {
  const resume = await resumeService.getResumeText(
    req.user._id,
    req.params.resumeId
  );

  res.status(200).json({
    success: true,
    message: "Resume text retrieved successfully",
    data: resume,
  });
};

/**
 * Create builder resume.
 */
const createBuilderResume = async (req, res) => {
  const resume = await resumeService.createBuilderResume(
    req.user._id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Resume created successfully",
    data: resume,
  });
};

/**
 * Update builder resume.
 */
const updateBuilderResume = async (req, res) => {
  const resume = await resumeService.updateBuilderResume(
    req.user._id,
    req.params.resumeId,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Resume updated successfully",
    data: resume,
  });
};

/**
 * Set default resume.
 */
const setDefaultResume = async (req, res) => {
  const resume = await resumeService.setDefaultResume(
    req.user._id,
    req.params.resumeId
  );

  res.status(200).json({
    success: true,
    message: "Default resume updated successfully",
    data: resume,
  });
};

/**
 * Generate and download builder resume PDF.
 */
const downloadBuilderPdf = async (req, res) => {
  const result = await resumeService.generateBuilderPdf(
    req.user._id,
    req.params.resumeId
  );

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${result.fileName}"`
  );
  res.setHeader("Content-Length", result.buffer.length);

  res.status(200).send(result.buffer);
};

/**
 * Delete resume.
 */
const deleteResume = async (req, res) => {
  await resumeService.deleteCandidateResume(
    req.user._id,
    req.params.resumeId
  );

  res.status(200).json({
    success: true,
    message: "Resume deleted successfully",
  });
};

module.exports = {
  uploadResume,
  getCandidateResumes,
  getResumeById,
  getResumeText,
  createBuilderResume,
  updateBuilderResume,
  setDefaultResume,
  downloadBuilderPdf,
  deleteResume,
};
