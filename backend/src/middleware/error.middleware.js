const logger = require("../logger/logger");
const STATUS_CODES = require("../constants/statusCodes");

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = STATUS_CODES.CONFLICT;
    const field = Object.keys(err.keyValue || {})[0];
    message = field
      ? `${field} already exists`
      : "Duplicate value already exists";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = STATUS_CODES.BAD_REQUEST;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = STATUS_CODES.BAD_REQUEST;
    message = "Invalid resource ID";
  }

  // Log the error
  logger.error({
    message: err.message,
    method: req.method,
    url: req.originalUrl,
    stack: err.stack,
  });

  // Multer upload errors
if (err.name === "MulterError") {
  statusCode = STATUS_CODES.BAD_REQUEST;

  if (err.code === "LIMIT_FILE_SIZE") {
    message = "Uploaded file exceeds the allowed size";
  } else if (err.code === "LIMIT_FILE_COUNT") {
    message = "Too many files uploaded";
  } else {
    message = err.message;
  }
}

  return res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production" && statusCode === 500
        ? "Internal server error"
        : message,
    ...(process.env.NODE_ENV !== "production" && {
      stack: err.stack,
    }),
  });
};

module.exports = errorMiddleware;
