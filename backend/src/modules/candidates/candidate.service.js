const { User, CandidateProfile } = require("../../models");

/**
 * Create a candidate profile.
 */
const createCandidateProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== "candidate") {
    const error = new Error("Only candidates can create candidate profiles");
    error.statusCode = 403;
    throw error;
  }

  const existingProfile = await CandidateProfile.findOne({ userId });

  if (existingProfile) {
    const error = new Error("Candidate profile already exists");
    error.statusCode = 409;
    throw error;
  }

  const profile = await CandidateProfile.create({
    userId,
  });

  return profile;
};

/**
 * Get own candidate profile.
 */
const getMyProfile = async (userId) => {
  let profile = await CandidateProfile.findOne({ userId })
    .populate("userId", "name email profileImage phone")
    .lean();

  // Create an empty profile if one does not exist yet.
  if (!profile) {
    profile = await CandidateProfile.create({ userId });

    profile = await CandidateProfile.findById(profile._id)
      .populate("userId", "name email profileImage phone")
      .lean();
  }

  return profile;
};

/**
 * Update candidate profile.
 */
const updateCandidateProfile = async (userId, updateData) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (user.role !== "candidate") {
    const error = new Error("Only candidates can update candidate profiles");
    error.statusCode = 403;
    throw error;
  }

  const profile = await CandidateProfile.findOneAndUpdate(
    { userId },
    {
      $set: updateData,
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).populate("userId", "name email profileImage phone");

  return profile;
};

/**
 * Get a candidate profile by user ID.
 */
const getCandidateById = async (userId) => {
  const user = await User.findOne({
    _id: userId,
    role: "candidate",
    isActive: true,
  }).select("name email profileImage phone role createdAt");

  if (!user) {
    const error = new Error("Candidate not found");
    error.statusCode = 404;
    throw error;
  }

  const profile = await CandidateProfile.findOne({ userId }).lean();

  return {
    user,
    profile,
  };
};

/**
 * Get candidates with pagination and filters.
 */
const getAllCandidates = async ({ page = 1, limit = 10, skill, location }) => {
  const filter = {};

  if (skill) {
    filter.skills = {
      $regex: skill,
      $options: "i",
    };
  }

  if (location) {
    filter.currentLocation = {
      $regex: location,
      $options: "i",
    };
  }

  const currentPage = Number(page);
  const pageSize = Number(limit);

  const skip = (currentPage - 1) * pageSize;

  const [profiles, total] = await Promise.all([
    CandidateProfile.find(filter)
      .populate({
        path: "userId",
        match: {
          role: "candidate",
          isActive: true,
        },
        select: "name email profileImage",
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),

    CandidateProfile.countDocuments(filter),
  ]);

  // Remove profiles belonging to inactive or non-candidate users.
  const candidates = profiles.filter((profile) => profile.userId !== null);

  return {
    candidates,
    pagination: {
      total,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

module.exports = {
  createCandidateProfile,
  getMyProfile,
  updateCandidateProfile,
  getCandidateById,
  getAllCandidates,
};
