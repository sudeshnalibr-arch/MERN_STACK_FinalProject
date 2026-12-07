const winston = require("winston");
const path = require("path");

const LOG_DIR = path.join(process.cwd(), "logs");

const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: "YYYY-MM-DD HH:mm:ss",
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: "HH:mm:ss",
  }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const extra = Object.keys(meta).length
      ? JSON.stringify(meta)
      : "";

    return `${timestamp} [${level}]: ${message} ${extra}`;
  })
);

const transports = [
  new winston.transports.Console({
    format: consoleFormat,
  }),
];

// Create file logs only outside the test environment.
if (process.env.NODE_ENV !== "test") {
  transports.push(
    new winston.transports.File({
      filename: path.join(LOG_DIR, "error.log"),
      level: "error",
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, "combined.log"),
    })
  );
}

module.exports = {
  LOG_DIR,
  logFormat,
  consoleFormat,
  transports,
};