
const jwt = require("jsonwebtoken");

/**
 * Generate an access token.
 */
const generateAccessToken = (user, sessionId) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      sessionId: sessionId.toString(),
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    }
  );
};

/**
 * Generate a refresh token.
 */
const generateRefreshToken = (user, sessionId) => {
  return jwt.sign(
    {
      id: user._id,
      sessionId: sessionId.toString(),
      tokenType: "refresh",
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    }
  );
};

/**
 * Generate both tokens.
 */
const generateTokenPair = (user, sessionId) => {
  const accessToken = generateAccessToken(user, sessionId);
  const refreshToken = generateRefreshToken(user, sessionId);

  return {
    accessToken,
    refreshToken,
  };
};

/**
 * Verify access token.
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

/**
 * Verify refresh token.
 */
const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

  if (decoded.tokenType !== "refresh" || !decoded.sessionId) {
    throw new Error("Invalid refresh token");
  }

  return decoded;
};

/**
 * Decode a token without verifying its signature.
 * Use only for inspection, never authentication.
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
};
