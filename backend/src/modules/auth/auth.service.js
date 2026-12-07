// const bcrypt = require("bcryptjs");
// const crypto = require("crypto");

// const { User } = require("../../models");
// const { sendPasswordResetEmail } = require("../../services/email.service");

// const {
//   generateTokenPair,
//   verifyRefreshToken,
// } = require("../../services/token.service");

// const { ROLES } = require("../../constants/roles");

// /**
//  * Hash a refresh token before storing it.
//  */
// const hashToken = (token) => {
//   return crypto.createHash("sha256").update(token).digest("hex");
// };

// /**
//  * Remove sensitive fields from user response.
//  */
// const sanitizeUser = (user) => {
//   const userObject = user.toObject();

//   delete userObject.password;
//   delete userObject.refreshToken;

//   return userObject;
// };

// /**
//  * Register a new user.
//  */
// const register = async (userData) => {
//   const { name, email, password } = userData;

//   const existingUser = await User.findOne({ email });

//   if (existingUser) {
//     const error = new Error("Email is already registered");
//     error.statusCode = 409;
//     throw error;
//   }

//   const hashedPassword = await bcrypt.hash(password, 12);

//   const user = await User.create({
//     name,
//     email,
//     password: hashedPassword,
//     role: ROLES.CANDIDATE,
//   });

//   return sanitizeUser(user);
// };

// /**
//  * Login user.
//  */
// const login = async (email, password) => {
//   const user = await User.findOne({ email }).select("+password +refreshToken");

//   if (!user) {
//     const error = new Error("Invalid email or password");
//     error.statusCode = 401;
//     throw error;
//   }

//   if (!user.isActive) {
//     const error = new Error("Your account is inactive");
//     error.statusCode = 403;
//     throw error;
//   }

//   const isPasswordValid = await bcrypt.compare(
//     password,
//     user.password
//   );

//   if (!isPasswordValid) {
//     const error = new Error("Invalid email or password");
//     error.statusCode = 401;
//     throw error;
//   }

//   const tokens = generateTokenPair(user);

//   user.refreshToken = hashToken(tokens.refreshToken);
//   user.lastLogin = new Date();

//   await user.save();

//   return {
//     user: sanitizeUser(user),
//     ...tokens,
//   };
// };

// /**
//  * Refresh access token and rotate refresh token.
//  */
// const refresh = async (refreshToken) => {
//   if (!refreshToken) {
//     const error = new Error("Refresh token is required");
//     error.statusCode = 401;
//     throw error;
//   }

//   let decoded;

// try {
//   decoded = verifyRefreshToken(refreshToken);
// } catch (error) {
//   const authError = new Error("Invalid refresh token");
//   authError.statusCode = 401;
//   throw authError;
// }

//   const user = await User.findById(decoded.id)
//     .select("+refreshToken");

//   if (!user || !user.isActive || !user.refreshToken) {
//     const error = new Error("Invalid refresh token");
//     error.statusCode = 401;
//     throw error;
//   }

//   const incomingHash = hashToken(refreshToken);

//   const isTokenValid = crypto.timingSafeEqual(
//     Buffer.from(incomingHash),
//     Buffer.from(user.refreshToken)
//   );

//   if (!isTokenValid) {
//     const error = new Error("Refresh token has been revoked or reused");
//     error.statusCode = 401;
//     throw error;
//   }

//   const tokens = generateTokenPair(user);

//   // Rotate the refresh token.
//   user.refreshToken = hashToken(tokens.refreshToken);

//   await user.save();

//   return tokens;
// };


// /**
//  * Hash a password reset token before storing it.
//  */
// const hashResetToken = (token) => {
//   return crypto.createHash("sha256").update(token).digest("hex");
// };

// /**
//  * Request a password reset.
//  */
// const forgotPassword = async (email) => {
//   const normalizedEmail = email.trim().toLowerCase();

//   const user = await User.findOne({ email: normalizedEmail });

//   // Do not reveal whether an email address is registered.
//   if (!user) {
//     return;
//   }

//   // Generate a secure random token.
//   const resetToken = crypto.randomBytes(32).toString("hex");

//   // Store only the hashed token.
//   user.passwordResetToken = hashResetToken(resetToken);
//   user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

//   await user.save();

//   const frontendUrl = process.env.FRONTEND_URL;

//   if (!frontendUrl) {
//     user.passwordResetToken = undefined;
//     user.passwordResetExpires = undefined;
//     await user.save();

//     throw new Error("FRONTEND_URL is not configured");
//   }

//   const resetLink =
//     `${frontendUrl.replace(/\/$/, "")}/reset-password/${resetToken}`;

//   try {
//     await sendPasswordResetEmail(user, resetLink);
//   } catch (error) {
//     // Invalidate the token if the email could not be sent.
//     user.passwordResetToken = undefined;
//     user.passwordResetExpires = undefined;
//     await user.save();

//     throw error;
//   }
// };

// /**
//  * Reset password using the emailed token.
//  */
// const resetPassword = async (token, newPassword) => {
//   if (!token) {
//     const error = new Error("Reset token is required");
//     error.statusCode = 400;
//     throw error;
//   }

//   if (!newPassword || newPassword.length < 8) {
//     const error = new Error(
//       "Password must contain at least 8 characters"
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const hashedToken = hashResetToken(token);

//   const user = await User.findOne({
//     passwordResetToken: hashedToken,
//     passwordResetExpires: { $gt: new Date() },
//   }).select("+password +refreshToken +passwordResetToken +passwordResetExpires");

//   if (!user) {
//     const error = new Error("Invalid or expired password reset link");
//     error.statusCode = 400;
//     throw error;
//   }

//   user.password = await bcrypt.hash(newPassword, 12);

//   // Invalidate the reset token after successful use.
//   user.passwordResetToken = undefined;
//   user.passwordResetExpires = undefined;

//   // Revoke the stored refresh token.
//   user.refreshToken = undefined;

//   await user.save();

//   return true;
// };

// /**
//  * Update password for an authenticated user.
//  */
// const updatePassword = async (
//   userId,
//   currentPassword,
//   newPassword
// ) => {
//   if (!currentPassword || !newPassword) {
//     const error = new Error(
//       "Current password and new password are required"
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   if (newPassword.length < 8) {
//     const error = new Error(
//       "New password must contain at least 8 characters"
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const user = await User.findById(userId)
//     .select("+password +refreshToken");

//   if (!user) {
//     const error = new Error("User not found");
//     error.statusCode = 404;
//     throw error;
//   }

//   const isPasswordValid = await bcrypt.compare(
//     currentPassword,
//     user.password
//   );

//   if (!isPasswordValid) {
//     const error = new Error("Current password is incorrect");
//     error.statusCode = 401;
//     throw error;
//   }

//   if (currentPassword === newPassword) {
//     const error = new Error(
//       "New password must be different from current password"
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   user.password = await bcrypt.hash(newPassword, 12);

//   // Revoke the stored refresh token.
//   user.refreshToken = undefined;

//   await user.save();

//   return true;
// };

// /**
//  * Logout user.
//  */
// const logout = async (userId) => {
//   const user = await User.findById(userId).select("+refreshToken");

//   if (!user) {
//     const error = new Error("User not found");
//     error.statusCode = 404;
//     throw error;
//   }

//   user.refreshToken = undefined;

//   await user.save();

//   return true;
// };

// /**
//  * Get currently authenticated user.
//  */
// const getCurrentUser = async (userId) => {
//   const user = await User.findById(userId);

//   if (!user) {
//     const error = new Error("User not found");
//     error.statusCode = 404;
//     throw error;
//   }

//   return sanitizeUser(user);
// };

// module.exports = {
//   register,
//   login,
//   refresh,
//   logout,
//   getCurrentUser,
//   forgotPassword,
//   resetPassword,
//   updatePassword,
// };


const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const { User } = require("../../models");
const Session = require("../../models/Session");

const {
  sendPasswordResetEmail,
  sendVerificationOtpEmail,
} = require("../../services/email.service");

const {
  generateTokenPair,
  verifyRefreshToken,
} = require("../../services/token.service");

const { ROLES } = require("../../constants/roles");

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const sanitizeUser = (user) => {
  const userObject = user.toObject();

  delete userObject.password;
  delete userObject.refreshToken;

  return userObject;
};

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const hashEmailOtp = (otp) => {
  const secret = process.env.EMAIL_OTP_SECRET;

  if (!secret) {
    throw new Error("EMAIL_OTP_SECRET is not configured");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(otp)
    .digest("hex");
};

const generateEmailOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const issueVerificationOtp = async (user, enforceCooldown = true) => {
  if (user.isEmailVerified) {
    throw createError("Email is already verified", 400);
  }

  const now = new Date();

  if (
    enforceCooldown &&
    user.emailVerificationLastSentAt &&
    now - user.emailVerificationLastSentAt < 60 * 1000
  ) {
    throw createError(
      "Please wait 60 seconds before requesting another OTP",
      429
    );
  }

  const otp = generateEmailOtp();

  user.emailVerificationOtp = hashEmailOtp(otp);
  user.emailVerificationOtpExpires = new Date(
    now.getTime() + 10 * 60 * 1000
  );
  user.emailVerificationAttempts = 0;
  user.emailVerificationLastSentAt = now;

  await user.save();

  try {
    await sendVerificationOtpEmail(user, otp);
  } catch (error) {
    user.emailVerificationOtp = null;
    user.emailVerificationOtpExpires = null;
    user.emailVerificationAttempts = 0;
    user.emailVerificationLastSentAt = null;

    await user.save();

    throw error;
  }
};

/**
 * Basic device information from the User-Agent header.
 */
const getDeviceDetails = (userAgent = "") => {
  let browser = "Unknown Browser";
  let operatingSystem = "Unknown OS";
  let deviceName = "Unknown Device";

  if (/edg/i.test(userAgent)) browser = "Microsoft Edge";
  else if (/opr|opera/i.test(userAgent)) browser = "Opera";
  else if (/chrome/i.test(userAgent)) browser = "Google Chrome";
  else if (/firefox/i.test(userAgent)) browser = "Firefox";
  else if (/safari/i.test(userAgent)) browser = "Safari";

  if (/windows/i.test(userAgent)) operatingSystem = "Windows";
  else if (/android/i.test(userAgent)) operatingSystem = "Android";
  else if (/iphone|ipad|ios/i.test(userAgent)) operatingSystem = "iOS";
  else if (/macintosh|mac os/i.test(userAgent)) operatingSystem = "macOS";
  else if (/linux/i.test(userAgent)) operatingSystem = "Linux";

  if (/ipad/i.test(userAgent)) deviceName = "iPad";
  else if (/iphone/i.test(userAgent)) deviceName = "iPhone";
  else if (/android/i.test(userAgent)) deviceName = "Android Device";
  else if (/windows/i.test(userAgent)) deviceName = "Windows Device";
  else if (/macintosh|mac os/i.test(userAgent)) deviceName = "Mac";
  else if (/linux/i.test(userAgent)) deviceName = "Linux Device";

  return {
    browser,
    operatingSystem,
    deviceName,
  };
};

/**
 * Register a new user.
 */
const register = async (userData) => {
  const { name, email, password } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw createError("Email is already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
     email: normalizedEmail,
    password: hashedPassword,
    role: ROLES.CANDIDATE,
     isEmailVerified: false,
  });

   await issueVerificationOtp(user, false);

  return sanitizeUser(user);
};

/** resend verification otp */

const resendVerificationOtp = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select(
    "+emailVerificationOtp +emailVerificationOtpExpires"
  );

  if (!user) {
    throw createError("User not found", 404);
  }

  await issueVerificationOtp(user, true);

  return true;
};

/**
 *  Verify otp
 */
const verifyEmailOtp = async (email, otp) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select(
    "+emailVerificationOtp +emailVerificationOtpExpires"
  );

  if (!user) {
    throw createError("User not found", 404);
  }

  if (user.isEmailVerified) {
    return true;
  }

  if (!/^\d{6}$/.test(otp || "")) {
    throw createError("Please enter a valid six-digit OTP", 400);
  }

  if (
    !user.emailVerificationOtp ||
    !user.emailVerificationOtpExpires ||
    user.emailVerificationOtpExpires <= new Date()
  ) {
    throw createError("OTP has expired. Please request a new OTP.", 400);
  }

  if (user.emailVerificationAttempts >= 5) {
    throw createError(
      "Maximum verification attempts reached. Please request a new OTP.",
      429
    );
  }

  const incomingHash = hashEmailOtp(otp);

  const isOtpValid = crypto.timingSafeEqual(
    Buffer.from(user.emailVerificationOtp, "hex"),
    Buffer.from(incomingHash, "hex")
  );

  if (!isOtpValid) {
    user.emailVerificationAttempts += 1;

    const attemptsRemaining = 5 - user.emailVerificationAttempts;

    if (attemptsRemaining === 0) {
      user.emailVerificationOtp = null;
      user.emailVerificationOtpExpires = null;
    }

    await user.save();

    throw createError(
      attemptsRemaining === 0
        ? "Maximum attempts reached. Please request a new OTP."
        : `Incorrect OTP. ${attemptsRemaining} attempts remaining.`,
      attemptsRemaining === 0 ? 429 : 400
    );
  }

  user.isEmailVerified = true;
  user.emailVerificationOtp = null;
  user.emailVerificationOtpExpires = null;
  user.emailVerificationAttempts = 0;
  user.emailVerificationLastSentAt = null;

  await user.save();

  return true;
};

/**
 * Login user and create a separate session.
 */
const login = async (email, password, requestInfo = {}) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw createError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw createError("Your account is inactive", 403);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw createError("Invalid email or password", 401);
  }

  const deviceDetails = getDeviceDetails(requestInfo.userAgent);

  // Create a Session document first to obtain its ID.
  const session = new Session({
    userId: user._id,
    deviceName: deviceDetails.deviceName,
    browser: deviceDetails.browser,
    operatingSystem: deviceDetails.operatingSystem,
    ipAddress: requestInfo.ipAddress || null,
    location: null,
    loginAt: new Date(),
    lastActiveAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  // Both tokens will contain this session ID.
  const tokens = generateTokenPair(user, session._id);

  const refreshTokenData = verifyRefreshToken(tokens.refreshToken);

  session.refreshTokenHash = hashToken(tokens.refreshToken);
  session.expiresAt = new Date(refreshTokenData.exp * 1000);

  await session.save();

  user.lastLogin = new Date();

  // Clear the old single-device refresh token, if present.
  user.refreshToken = undefined;

  await user.save();

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

/**
 * Refresh access token and rotate refresh token.
 */
const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw createError("Refresh token is required", 401);
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw createError("Invalid refresh token", 401);
  }

  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    throw createError("Invalid refresh token", 401);
  }

  const incomingHash = hashToken(refreshToken);

  // Generate the replacement token pair for the same session.
  const tokens = generateTokenPair(user, decoded.sessionId);
  const newRefreshTokenData = verifyRefreshToken(tokens.refreshToken);

  // Atomic rotation: only one request can replace the old token.
  const session = await Session.findOneAndUpdate(
    {
      _id: decoded.sessionId,
      userId: user._id,
      refreshTokenHash: incomingHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        refreshTokenHash: hashToken(tokens.refreshToken),
        lastActiveAt: new Date(),
        expiresAt: new Date(newRefreshTokenData.exp * 1000),
      },
    },
    { new: true }
  );

  if (!session) {
    throw createError(
      "Refresh token has been revoked or reused",
      401
    );
  }

  return tokens;
};

/**
 * Hash a password reset token.
 */
const hashResetToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Request a password reset.
 */
const forgotPassword = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail });

  if (!user) return;

  const resetToken = crypto.randomBytes(32).toString("hex");

  user.passwordResetToken = hashResetToken(resetToken);
  user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  const frontendUrl = process.env.FRONTEND_URL;

  if (!frontendUrl) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    throw new Error("FRONTEND_URL is not configured");
  }

  const resetLink =
    `${frontendUrl.replace(/\/$/, "")}/reset-password/${resetToken}`;

  try {
    await sendPasswordResetEmail(user, resetLink);
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    throw error;
  }
};

/**
 * Reset password using the emailed token.
 */
const resetPassword = async (token, newPassword) => {
  if (!token) {
    throw createError("Reset token is required", 400);
  }

  if (!newPassword || newPassword.length < 8) {
    throw createError("Password must contain at least 8 characters", 400);
  }

  const hashedToken = hashResetToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select("+password +refreshToken +passwordResetToken +passwordResetExpires");

  if (!user) {
    throw createError("Invalid or expired password reset link", 400);
  }

  user.password = await bcrypt.hash(newPassword, 12);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshToken = undefined;

  await user.save();

  // Password reset invalidates every device session.
  await Session.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  return true;
};

/**
 * Update password for an authenticated user.
 */
const updatePassword = async (userId, currentPassword, newPassword) => {
  if (!currentPassword || !newPassword) {
    throw createError(
      "Current password and new password are required",
      400
    );
  }

  if (newPassword.length < 8) {
    throw createError("New password must contain at least 8 characters", 400);
  }

  const user = await User.findById(userId).select("+password +refreshToken");

  if (!user) {
    throw createError("User not found", 404);
  }

  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isPasswordValid) {
    throw createError("Current password is incorrect", 401);
  }

  if (currentPassword === newPassword) {
    throw createError(
      "New password must be different from current password",
      400
    );
  }

  user.password = await bcrypt.hash(newPassword, 12);
  user.refreshToken = undefined;

  await user.save();

  // Invalidate every session after password change.
  await Session.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  return true;
};

/**
 * Logout only the current device.
 */
const logout = async (userId, sessionId) => {
  if (!sessionId) {
    throw createError("Current session could not be identified", 401);
  }

  const session = await Session.findOneAndUpdate(
    {
      _id: sessionId,
      userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    { new: true }
  );

  if (!session) {
    throw createError("Session not found or already revoked", 404);
  }

  return true;
};

/**
 * Get currently authenticated user.
 */
const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw createError("User not found", 404);
  }

  return sanitizeUser(user);
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  updatePassword,
  resendVerificationOtp,
  verifyEmailOtp,
};
