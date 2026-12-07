
const rateLimit = require("express-rate-limit");
const STATUS_CODES = require("../constants/statusCodes");

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes

  limit: 100,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },

  statusCode: STATUS_CODES.TOO_MANY_REQUESTS,
});

// Stricter limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  // Higher limit during automated tests.
  limit: process.env.NODE_ENV === "test" ? 1000 :100,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },

  statusCode: STATUS_CODES.TOO_MANY_REQUESTS,

  skipSuccessfulRequests: true,
});
module.exports = {
  apiLimiter,
  authLimiter,
};
