// const authService = require("./auth.service");
// const AUTH_CONSTANTS = require("./auth.constants");

// /**
//  * Set authentication cookies.
//  */
// const setAuthCookies = (res, tokens) => {
//   const options = AUTH_CONSTANTS.COOKIE_OPTIONS;

//   res.cookie(
//     AUTH_CONSTANTS.ACCESS_TOKEN_COOKIE,
//     tokens.accessToken,
//     {
//       ...options,
//       maxAge: AUTH_CONSTANTS.ACCESS_TOKEN_MAX_AGE,
//     }
//   );

//   res.cookie(
//     AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE,
//     tokens.refreshToken,
//     {
//       ...options,
//       maxAge: AUTH_CONSTANTS.REFRESH_TOKEN_MAX_AGE,
//       path: "/api/auth",
//     }
//   );
// };

// /**
//  * Clear authentication cookies.
//  */
// const clearAuthCookies = (res) => {
//   const options = AUTH_CONSTANTS.COOKIE_OPTIONS;

//   res.clearCookie(
//     AUTH_CONSTANTS.ACCESS_TOKEN_COOKIE,
//     options
//   );

//   res.clearCookie(
//     AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE,
//     {
//       ...options,
//       path: "/api/auth",
//     }
//   );
// };

// /**
//  * Register controller.
//  */
// const register = async (req, res) => {
//   const user = await authService.register(req.body);

//   res.status(201).json({
//     success: true,
//     message: "Registration successful",
//     data: user,
//   });
// };

// /**
//  * Login controller.
//  */
// const login = async (req, res) => {
//   const { email, password } = req.body;

//   const result = await authService.login(email, password);

//   setAuthCookies(res, result);

//   res.status(200).json({
//     success: true,
//     message: "Login successful",
//     data: {
//       user: result.user,
//       accessToken: result.accessToken,
//     },
//   });
// };

// /**
//  * Refresh token controller.
//  */
// const refresh = async (req, res) => {
//   const refreshToken =
//     req.cookies[AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE] ||
//     req.body.refreshToken;

//   const tokens = await authService.refresh(refreshToken);

//   setAuthCookies(res, tokens);

//   res.status(200).json({
//     success: true,
//     message: "Token refreshed successfully",
//     data: {
//       accessToken: tokens.accessToken,
//     },
//   });
// };

// /**
//  * Forgot password controller.
//  */
// const forgotPassword = async (req, res) => {
//   await authService.forgotPassword(req.body.email);

//   res.status(200).json({
//     success: true,
//     message:
//       "If an account exists with this email, a password reset link has been sent.",
//   });
// };

// /**
//  * Reset password controller.
//  */
// const resetPassword = async (req, res) => {
//   await authService.resetPassword(
//     req.params.token,
//     req.body.newPassword
//   );

//   res.status(200).json({
//     success: true,
//     message: "Password reset successfully. Please log in again.",
//   });
// };

// /**
//  * Update password controller.
//  */
// const updatePassword = async (req, res) => {
//   await authService.updatePassword(
//     req.user._id,
//     req.body.currentPassword,
//     req.body.newPassword
//   );

//   clearAuthCookies(res);

//   res.status(200).json({
//     success: true,
//     message: "Password updated successfully. Please log in again.",
//   });
// };

// /**
//  * Logout controller.
//  */
// const logout = async (req, res) => {
//   await authService.logout(req.user._id);

//   clearAuthCookies(res);

//   res.status(200).json({
//     success: true,
//     message: "Logout successful",
//   });
// };

// /**
//  * Get current authenticated user.
//  */
// const getCurrentUser = async (req, res) => {
//   const user = await authService.getCurrentUser(req.user._id);

//   res.status(200).json({
//     success: true,
//     message: "User retrieved successfully",
//     data: user,
//   });
// };

// module.exports = {
//   register,
//   login,
//   refresh,
//   forgotPassword,
//   resetPassword,
//   updatePassword,
//   logout,
//   getCurrentUser,
// };


const authService = require("./auth.service");
const AUTH_CONSTANTS = require("./auth.constants");

/**
 * Set authentication cookies.
 */
const setAuthCookies = (res, tokens) => {
  const options = AUTH_CONSTANTS.COOKIE_OPTIONS;

  res.cookie(
    AUTH_CONSTANTS.ACCESS_TOKEN_COOKIE,
    tokens.accessToken,
    {
      ...options,
      maxAge: AUTH_CONSTANTS.ACCESS_TOKEN_MAX_AGE,
    }
  );

  res.cookie(
    AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE,
    tokens.refreshToken,
    {
      ...options,
      maxAge: AUTH_CONSTANTS.REFRESH_TOKEN_MAX_AGE,
      path: "/api/auth",
    }
  );
};

/**
 * Clear authentication cookies.
 */
const clearAuthCookies = (res) => {
  const options = AUTH_CONSTANTS.COOKIE_OPTIONS;

  res.clearCookie(
    AUTH_CONSTANTS.ACCESS_TOKEN_COOKIE,
    options
  );

  res.clearCookie(
    AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE,
    {
      ...options,
      path: "/api/auth",
    }
  );
};

/**
 * Register controller.
 */
const register = async (req, res) => {
  const user = await authService.register(req.body);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: user,
  });
};

/**
 * Resend email verification OTP.
 */
const resendVerificationOtp = async (req, res) => {
  await authService.resendVerificationOtp(req.body.email);

  res.status(200).json({
    success: true,
    message: "A new verification OTP has been sent to your email.",
  });
};

/**
 * Verify email using OTP.
 */
const verifyEmailOtp = async (req, res) => {
  await authService.verifyEmailOtp(
    req.body.email,
    req.body.otp
  );

  res.status(200).json({
    success: true,
    message: "Email verified successfully. You can now log in.",
  });
};

/**
 * Login controller.
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login(email, password, {
    userAgent: req.get("user-agent"),
    ipAddress: req.ip,
  });

  setAuthCookies(res, result);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
};

/**
 * Refresh token controller.
 */
// const refresh = async (req, res) => {
//   const refreshToken =
//     req.cookies[AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE] ||
//     req.body.refreshToken;

//   const tokens = await authService.refresh(refreshToken);

//   setAuthCookies(res, tokens);

//   res.status(200).json({
//     success: true,
//     message: "Token refreshed successfully",
//     data: {
//       accessToken: tokens.accessToken,
//     },
//   });
// };

const refresh = async (req, res) => {
  const refreshToken =
    req.cookies?.[AUTH_CONSTANTS.REFRESH_TOKEN_COOKIE] ||
    req.body?.refreshToken;

  const tokens = await authService.refresh(refreshToken);

  setAuthCookies(res, tokens);

  res.status(200).json({
    success: true,
    message: "Token refreshed successfully",
    data: {
      accessToken: tokens.accessToken,
    },
  });
};

/**
 * Forgot password controller.
 */
const forgotPassword = async (req, res) => {
  await authService.forgotPassword(req.body.email);

  res.status(200).json({
    success: true,
    message:
      "If an account exists with this email, a password reset link has been sent.",
  });
};

/**
 * Reset password controller.
 */
const resetPassword = async (req, res) => {
  await authService.resetPassword(
    req.params.token,
    req.body.newPassword
  );

  res.status(200).json({
    success: true,
    message: "Password reset successfully. Please log in again.",
  });
};

/**
 * Update password controller.
 */
const updatePassword = async (req, res) => {
  await authService.updatePassword(
    req.user._id,
    req.body.currentPassword,
    req.body.newPassword
  );

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Password updated successfully. Please log in again.",
  });
};

/**
 * Logout controller.
 */
const logout = async (req, res) => {
  await authService.logout(req.user._id, req.sessionId);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

/**
 * Get current authenticated user.
 */
const getCurrentUser = async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);

  res.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: user,
  });
};

module.exports = {
  register,
  login,
  refresh,
  forgotPassword,
  resetPassword,
  updatePassword,
  logout,
  getCurrentUser,
  resendVerificationOtp,
  verifyEmailOtp,
};
