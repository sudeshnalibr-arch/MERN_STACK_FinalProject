const { Server } = require("socket.io");
const { registerSocketHandlers } = require("../sockets/socketHandler");

let io;

/**
 * Initialize Socket.IO server.
 */
const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  registerSocketHandlers(io);

  console.log("Socket.IO server initialized");

  return io;
};

/**
 * Get Socket.IO instance.
 */
const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};