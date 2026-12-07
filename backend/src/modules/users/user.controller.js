const userService = require("./user.service");

/**
 * Get all users.
 * Admin only.
 */
const getAllUsers = async (req, res) => {

  const filters = { ...req.query };

  if (req.user.role === "recruiter") {
    filters.role = "interviewer";
  }
  const result = await userService.getAllUsers(req.query);

  res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    data: result.users,
    pagination: result.pagination,
  });
};

/**
 * Get all registered candidates.
 * Admin and recruiter only.
 */
const getAllCandidates = async (req, res) => {
  const result = await userService.getAllUsers({
    ...req.query,
    role: "candidate",
  });

  res.status(200).json({
    success: true,
    message: "Candidates retrieved successfully",
    data: result.users,
    pagination: result.pagination,
  });
};

/**
 * Get user by ID.
 * Admin or the account owner.
 */
const getUserById = async (req, res) => {
  const requestedUserId = req.params.userId;
  const loggedInUserId = req.user._id.toString();

  const isAdmin = req.user.role === "admin";
  const isOwner = requestedUserId === loggedInUserId;

  if (!isAdmin && !isOwner) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to view this user",
    });
  }

  const user = await userService.getUserById(requestedUserId);

  res.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: user,
  });
};

/**
 * Update own user profile.
 */
/**
 * Update own user profile.
 * Admin or account owner.
 */
const updateUser = async (req, res) => {
  const requestedUserId = req.params.userId;
  const loggedInUserId = req.user._id.toString();

  const isAdmin = req.user.role === "admin";
  const isOwner = requestedUserId === loggedInUserId;

  if (!isAdmin && !isOwner) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to update this user",
    });
  }

  const user = await userService.updateUser(
    requestedUserId,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: user,
  });
};

/**
 * Update account status.
 * Admin only.
 */
const updateUserStatus = async (req, res) => {
  const user = await userService.updateUserStatus(
    req.params.userId,
    req.body.isActive
  );

  res.status(200).json({
    success: true,
    message: "User status updated successfully",
    data: user,
  });
};

/**
 * Update user role.
 * Admin only.
 */
const updateUserRole = async (req, res) => {
  const user = await userService.updateUserRole(
    req.params.userId,
    req.body.role
  );

  res.status(200).json({
    success: true,
    message: "User role updated successfully",
    data: user,
  });
};

/**
 * Update own profile image.
 * Any authenticated user can update their own profile image,
 * regardless of their role.
 */
const updateProfileImage = async (req, res) => {
  const { userId } = req.params;

  // Get the logged-in user's ID.
  const currentUserId = req.user._id.toString();

  // Users can only update their own profile image.
  if (currentUserId !== userId) {
    const error = new Error(
      "You are not authorized to update this profile image"
    );

    error.statusCode = 403;
    throw error;
  }

  // Check whether an image was uploaded.
  if (!req.file) {
    const error = new Error("Please select a profile image");
    error.statusCode = 400;
    throw error;
  }

  // Upload image using the user service.
  const result = await userService.updateProfileImage(
    userId,
    req.file.buffer
  );

  return res.status(200).json({
    success: true,
    message: "Profile image updated successfully",
    data: result,
  });
};


/**
 * Delete user.
 * Admin only.
 */
const deleteUser = async (req, res) => {
  await userService.deleteUser(req.params.userId);

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
};

module.exports = {
  getAllUsers,
  getAllCandidates,
  getUserById,
  updateUser,
  updateUserStatus,
  updateUserRole,
  updateProfileImage,
  deleteUser,
};