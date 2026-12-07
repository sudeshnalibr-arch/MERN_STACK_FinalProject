

const jwt = require("jsonwebtoken");

const { User } = require("../models");
const Session = require("../models/Session");

const STATUS_CODES = require("../constants/statusCodes");
const MESSAGES = require("../constants/messages");
const asyncHandler = require("../utils/asyncHandler");

const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token && req.cookies) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return res.status(STATUS_CODES.UNAUTHORIZED).json({
      success: false,
      message: MESSAGES.TOKEN_MISSING,
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );
  } catch (error) {
    return res.status(STATUS_CODES.UNAUTHORIZED).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? MESSAGES.TOKEN_EXPIRED
          : MESSAGES.TOKEN_INVALID,
    });
  }

  // Reject access tokens that do not belong to a session.
  if (!decoded.sessionId) {
    return res.status(STATUS_CODES.UNAUTHORIZED).json({
      success: false,
      message: "Invalid session. Please log in again.",
    });
  }

  // Verify that this session still exists and is active.
  const session = await Session.findOne({
    _id: decoded.sessionId,
    userId: decoded.id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return res.status(STATUS_CODES.UNAUTHORIZED).json({
      success: false,
      message: "Your session has expired or been revoked. Please log in again.",
    });
  }

  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    return res.status(STATUS_CODES.UNAUTHORIZED).json({
      success: false,
      message: MESSAGES.UNAUTHORIZED,
    });
  }

  req.user = user;
  req.sessionId = session._id;

  next();
});

module.exports = {
  authenticate,
};
