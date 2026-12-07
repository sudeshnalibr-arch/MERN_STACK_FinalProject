
// Load environment variables first
require("./config/env");

const http = require("http");

const app = require("./app");

const connectDB = require("./config/db");

const {
  initializeSocket,
} = require("./config/socket");

const {
  connectRedis,
  disconnectRedis,
} = require("./config/redis");

const logger = require("./logger/logger");

const PORT = process.env.PORT || 5000;

// Create HTTP server using Express
const httpServer = http.createServer(app);

// Start application
const startServer = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    logger.info("MongoDB connected successfully.");

    // 2. Initialize Redis (optional service)
    try {
      await connectRedis();
      logger.info("Redis connected successfully.");
    } catch (redisError) {
      logger.warn(
        `Redis connection unavailable: ${redisError.message}`
      );
    }

    // 3. Initialize Socket.IO
    initializeSocket(httpServer);

    logger.info("Socket.IO initialized successfully.");

    // 4. Start HTTP server
    httpServer.listen(PORT, () => {
      logger.info(
        `Server running on http://localhost:${PORT}`
      );

      logger.info(
        `Environment: ${process.env.NODE_ENV || "development"}`
      );
    });
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`);

    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal) => {
  logger.info(`${signal} received. Shutting down server...`);

  httpServer.close(async () => {
    try {
      await disconnectRedis();

      logger.info("Server closed successfully.");

      process.exit(0);
    } catch (error) {
      logger.error(`Shutdown error: ${error.message}`);

      process.exit(1);
    }
  });
};

// Handle shutdown signals
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("SIGINT", () => shutdown("SIGINT"));

// Handle unexpected errors
process.on("unhandledRejection", (error) => {
  logger.error(`Unhandled rejection: ${error.message}`);

  httpServer.close(() => {
    process.exit(1);
  });
});


// Start server only when this file is executed directly
if (require.main === module) {
  startServer();
}

module.exports = {
  app,
  httpServer,
  startServer,
  shutdown,
};
