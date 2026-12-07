// const winston = require("winston");

// const logger = winston.createLogger({
//   level: process.env.NODE_ENV === "production"
//     ? "info"
//     : "debug",

//   format: winston.format.combine(
//     winston.format.timestamp(),

//     winston.format.json()
//   ),

//   transports: [
//     new winston.transports.Console(),

//     new winston.transports.File({
//       filename: "logs/error.log",
//       level: "error",
//     }),

//     new winston.transports.File({
//       filename: "logs/combined.log",
//     }),
//   ],
// });

// module.exports = logger;


const winston = require("winston");
const {
  logFormat,
  transports,
} = require("./logConfig");

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: logFormat,
  defaultMeta: {
    service: "ai-interview-platform",
  },
  transports,
  exitOnError: false,
});

module.exports = logger;
