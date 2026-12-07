
const morgan = require("morgan");
const logger = require("./logger");

// Send Morgan output to Winston
const stream = {
  write: (message) => {
    logger.info(message.trim(), {
      source: "http",
    });
  },
};

// Skip successful health-check requests to reduce noise
const skipHealthCheck = (req) => {
  return req.originalUrl === "/api/health";
};

const requestLogger = morgan(
  process.env.NODE_ENV === "production"
    ? "combined"
    : "dev",
  {
    stream,
    skip: skipHealthCheck,
  }
);

module.exports = requestLogger;
