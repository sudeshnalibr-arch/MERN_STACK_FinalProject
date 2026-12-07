const candidateService = require("./candidate.service");

/**
 * Create candidate profile.
 */
const createCandidateProfile = async (req, res) => {
  const profile = await candidateService.createCandidateProfile(
    req.user._id
  );

  res.status(201).json({
    success: true,
    message: "Candidate profile created successfully",
    data: profile,
  });
};

/**
 * Get own candidate profile.
 */
const getMyProfile = async (req, res) => {
  const profile = await candidateService.getMyProfile(
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Candidate profile retrieved successfully",
    data: profile,
  });
};

/**
 * Update own candidate profile.
 */
const updateCandidateProfile = async (req, res) => {
  const profile = await candidateService.updateCandidateProfile(
    req.user._id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Candidate profile updated successfully",
    data: profile,
  });
};

/**
 * Get candidate by user ID.
 * Recruiter, interviewer or admin.
 */
const getCandidateById = async (req, res) => {
  const candidate = await candidateService.getCandidateById(
    req.params.userId
  );

  res.status(200).json({
    success: true,
    message: "Candidate retrieved successfully",
    data: candidate,
  });
};

/**
 * Get all candidates.
 * Recruiter, interviewer or admin.
 */
const getAllCandidates = async (req, res) => {
  const result = await candidateService.getAllCandidates(req.query);

  res.status(200).json({
    success: true,
    message: "Candidates retrieved successfully",
    data: result.candidates,
    pagination: result.pagination,
  });
};

module.exports = {
  createCandidateProfile,
  getMyProfile,
  updateCandidateProfile,
  getCandidateById,
  getAllCandidates,
};