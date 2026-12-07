const express = require("express");

const router = express.Router();

const userController = require("./user.controller");

const {
  getUsersSchema,
  userIdSchema,
  updateUserSchema,
  updateUserStatusSchema,
  updateUserRoleSchema,
} = require("./user.validation");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authorizeRoles,
} = require("../../middleware/role.middleware");

const validate = require("../../middleware/validate.middleware");

const asyncHandler = require("../../utils/asyncHandler");

const {
  uploadProfileImage,
} = require("../../middleware/upload.middleware");

// All user routes require authentication.
router.use(authenticate);

// Admin: Get all users.
router.get(
  "/",
  authorizeRoles("admin", "recruiter"),
  validate(getUsersSchema, "query"),
  asyncHandler(userController.getAllUsers)
);

// Admin and recruiter: Get registered candidates.
router.get(
  "/candidates",
  authorizeRoles("admin", "recruiter"),
  validate(getUsersSchema, "query"),
  asyncHandler(userController.getAllCandidates)
);

router.patch(
  "/:userId/profile-image",
  validate(userIdSchema, "params"),
  uploadProfileImage.single("profileImage"),
  asyncHandler(userController.updateProfileImage)
);

// Admin or account owner: Get user by ID.
router.get(
  "/:userId",
  validate(userIdSchema, "params"),
  asyncHandler(userController.getUserById)
);

// Update own profile.
router.patch(
  "/:userId",
  validate(userIdSchema, "params"),
  validate(updateUserSchema),
  asyncHandler(userController.updateUser)
);

// Admin: Activate or deactivate account.
router.patch(
  "/:userId/status",
  authorizeRoles("admin"),
  validate(userIdSchema, "params"),
  validate(updateUserStatusSchema),
  asyncHandler(userController.updateUserStatus)
);

// Admin: Change user role.
router.patch(
  "/:userId/role",
  authorizeRoles("admin"),
  validate(userIdSchema, "params"),
  validate(updateUserRoleSchema),
  asyncHandler(userController.updateUserRole)
);

// Admin: Delete user.
router.delete(
  "/:userId",
  authorizeRoles("admin"),
  validate(userIdSchema, "params"),
  asyncHandler(userController.deleteUser)
);

module.exports = router;