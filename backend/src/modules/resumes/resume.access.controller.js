
const asyncHandler = require("../../utils/asyncHandler");

const {
  getResumeLibrary,
  getResumeLibraryDetails,
  downloadAccessibleResume,
} = require("../resumes/resume.access.service");

// GET /api/resume-library
const getResumeLibraryController = asyncHandler(async (req, res) => {
  const result = await getResumeLibrary(req.user, req.query);

  res.status(200).json({
    success: true,
    message: "Resume library fetched successfully",
    ...result,
  });
});

// GET /api/resume-library/:resumeId
const getResumeLibraryDetailsController = asyncHandler(async (req, res) => {
  const resume = await getResumeLibraryDetails(
    req.params.resumeId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Resume details fetched successfully",
    data: resume,
  });
});

// GET /api/resume-library/:resumeId/download
const downloadResumeController = asyncHandler(async (req, res) => {
  const result = await downloadAccessibleResume(
    req.params.resumeId,
    req.user
  );

  // Uploaded resume: redirect to its Cloudinary URL.
  if (result.fileUrl) {
    return res.redirect(result.fileUrl);
  }

  // Resume Builder resume: send the generated PDF.
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${result.fileName.replace(/["\r\n]/g, "_")}"`
  );
  res.setHeader("Content-Length", result.buffer.length);

  return res.send(result.buffer);
});

module.exports = {
  getResumeLibraryController,
  getResumeLibraryDetailsController,
  downloadResumeController,
};
