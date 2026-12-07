const express = require("express");

const router = express.Router();

const authController = require("./auth.controller");

const {
  registerSchema,
  loginSchema,
} = require("./auth.validation");

const validate = require("../../middleware/validate.middleware");

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const {
  authLimiter,
} = require("../../middleware/rateLimit.middleware");

const asyncHandler = require("../../utils/asyncHandler");

// Public routes
router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  asyncHandler(authController.register)
);

router.post(
  "/resend-otp",
  authLimiter,
  asyncHandler(authController.resendVerificationOtp)
);

router.post(
  "/verify-otp",
  authLimiter,
  asyncHandler(authController.verifyEmailOtp)
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  asyncHandler(authController.login)
);

router.post(
  "/refresh",
  authLimiter,
  asyncHandler(authController.refresh)
);

router.post(
  "/forgot-password",
  authLimiter,
  asyncHandler(authController.forgotPassword)
);

router.post(
  "/reset-password/:token",
  authLimiter,
  asyncHandler(authController.resetPassword)
);

// Protected routes

router.patch(
  "/update-password",
  authenticate,
  asyncHandler(authController.updatePassword)
);

router.post(
  "/logout",
  authenticate,
  asyncHandler(authController.logout)
);

router.get(
  "/me",
  authenticate,
  asyncHandler(authController.getCurrentUser)
);

module.exports = router;