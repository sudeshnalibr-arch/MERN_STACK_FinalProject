const { User } = require("../../models");
const cloudinary = require("../../config/cloudinary");
const uploadToCloudinary = require("../../utils/uploadToCloudinary");

/**
 * Get all users with pagination and filters.
 */
const getAllUsers = async ({
  page = 1,
  limit = 10,
  role,
  search,
}) => {
  // Convert query parameters into numbers.
  const currentPage = Number(page) || 1;
  const pageSize = Number(limit) || 10;

  const filter = {};

  if (role) {
    filter.role = role;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (currentPage - 1) * pageSize;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password -refreshToken")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

/**
 * Get a user by ID.
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId)
    .select("-password -refreshToken")
    .lean();

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

/**
 * Update user profile details.
 */
const updateUser = async (userId, updateData) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: updateData,
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password -refreshToken");

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

/**
 * Activate or deactivate a user account.
 */
const updateUserStatus = async (userId, isActive) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: { isActive },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password -refreshToken");

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

/**
 * Change a user's role.
 */
/**
 * Change a user's role.
 * Admin only.
 */
const updateUserRole = async (userId, role) => {
  // 1. Validate the requested role.
  const allowedRoles = ["candidate", "recruiter", "interviewer", "admin"];

  if (!allowedRoles.includes(role)) {
    const error = new Error("Invalid user role");
    error.statusCode = 400;
    throw error;
  }

  // 2. Find and update the user.
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: { role },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password -refreshToken");

  // 3. Check whether the user exists.
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const updateProfileImage = async (userId, fileBuffer) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  // Upload the new image to Cloudinary.
  const uploadedImage = await uploadToCloudinary(fileBuffer);

  const previousPublicId = user.profileImagePublicId;

  try {
    user.profileImage = uploadedImage.url;
    user.profileImagePublicId = uploadedImage.publicId;

    await user.save();
  } catch (error) {
    // Remove newly uploaded image if database saving fails.
    await cloudinary.uploader.destroy(uploadedImage.publicId);
    throw error;
  }

  // Delete previous image after successfully saving the new one.
  if (previousPublicId) {
    try {
      await cloudinary.uploader.destroy(previousPublicId);
    } catch (error) {
      console.error("Previous profile image cleanup failed:", error);
    }
  }

  return {
    profileImage: user.profileImage,
    profileImagePublicId: user.profileImagePublicId,
  };
};

/**
 * Delete a user account.
 */
const deleteUser = async (userId) => {
  const user = await User.findByIdAndDelete(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return true;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  updateUserRole,
  updateProfileImage,
  deleteUser,
};