
const express = require("express");
const setupSwagger = require("./config/swagger");

const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const routes = require("./routes");

const requestLogger = require("./logger/requestLogger");

const errorHandler = require("./middleware/error.middleware");


const app = express();

// 1. Security middleware
app.use(helmet());

// 2. CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// 3. Parse incoming JSON requests
app.use(express.json({ limit: "10mb" }));

// 4. Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

// 5. Parse cookies
app.use(cookieParser());

// 6. HTTP request logging
app.use(requestLogger);

// 7. Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Interview Platform API is running.",
    timestamp: new Date().toISOString(),
  });
});

// 8. Register all API routes
app.use("/api", routes);

// 69. Swagger documentation
setupSwagger(app);

// 10. Handle undefined routes
app.use((req, res, next) => {
  const error = new Error(
    `Route not found: ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
});

// 11. Global error handling middleware
app.use(errorHandler);

module.exports = app;
