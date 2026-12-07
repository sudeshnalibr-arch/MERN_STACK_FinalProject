const jwt = require("jsonwebtoken");
const { User } = require("../models");

/**
 * Socket.IO authentication middleware.
 */
const socketAuth = async (socket, next) => {
  try {
    // Get token from handshake auth or HTTP-only cookie.
    let token = socket.handshake.auth?.token;

    if (!token && socket.handshake.headers.cookie) {
      const cookies = socket.handshake.headers.cookie
        .split(";")
        .map((cookie) => cookie.trim());

      const accessCookie = cookies.find((cookie) =>
        cookie.startsWith("accessToken=")
      );

      if (accessCookie) {
        token = decodeURIComponent(
          accessCookie.substring("accessToken=".length)
        );
      }
    }

    if (!token) {
      return next(new Error("Authentication token is required"));
    }

    // Verify JWT.
    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );

    if (!decoded.id) {
      return next(new Error("Invalid authentication payload"));
    }

    // Find authenticated user.
    const user = await User.findById(decoded.id)
      .select("_id name email role isActive");

    if (!user || !user.isActive) {
      return next(new Error("User is not authorized"));
    }

    // Attach user to socket.
    socket.user = user;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new Error("Access token expired"));
    }

    if (error.name === "JsonWebTokenError") {
      return next(new Error("Invalid access token"));
    }

    next(error);
  }
};

module.exports = socketAuth;