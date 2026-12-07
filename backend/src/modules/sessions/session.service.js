
const crypto = require("crypto");
const Session = require("../../models/Session");

const hashRefreshToken = (refreshToken) => {
  return crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");
};

// Create a new session during login.
const createSession = async ({
  userId,
  refreshToken,
  deviceName,
  browser,
  operatingSystem,
  ipAddress,
  location,
  expiresAt,
}) => {
  if (!refreshToken) {
    throw new Error("Refresh token is required");
  }

  const session = await Session.create({
    userId,
    refreshTokenHash: hashRefreshToken(refreshToken),
    deviceName: deviceName || "Unknown Device",
    browser: browser || "Unknown Browser",
    operatingSystem: operatingSystem || "Unknown OS",
    ipAddress: ipAddress || null,
    location: location || null,
    expiresAt,
  });

  return session;
};

// Get all sessions belonging to the logged-in user.
const getUserSessions = async (userId, currentSessionId) => {
  const sessions = await Session.find({
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ lastActiveAt: -1 })
    .lean();

  return sessions.map((session) => ({
    _id: session._id,
    deviceName: session.deviceName,
    browser: session.browser,
    operatingSystem: session.operatingSystem,
    ipAddress: session.ipAddress,
    location: session.location,
    loginAt: session.loginAt,
    lastActiveAt: session.lastActiveAt,
    expiresAt: session.expiresAt,
    isCurrent:
      currentSessionId &&
      session._id.toString() === currentSessionId.toString(),
  }));
};

// Revoke one session belonging to the logged-in user.
const revokeSession = async (userId, sessionId) => {
  const session = await Session.findOneAndUpdate(
    {
      _id: sessionId,
      userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    {
      new: true,
    }
  );

  if (!session) {
    throw new Error("Session not found or already revoked");
  }

  return session;
};

// Revoke every other session but keep the current session.
const revokeOtherSessions = async (userId, currentSessionId) => {
  if (!currentSessionId) {
    throw new Error("Current session could not be identified");
  }

  const result = await Session.updateMany(
    {
      userId,
      _id: { $ne: currentSessionId },
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    }
  );

  return {
    revokedCount: result.modifiedCount,
  };
};

// Update activity for the current session.
const updateLastActive = async (sessionId) => {
  if (!sessionId) return null;

  return Session.findOneAndUpdate(
    {
      _id: sessionId,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        lastActiveAt: new Date(),
      },
    },
    { new: true }
  );
};

module.exports = {
  hashRefreshToken,
  createSession,
  getUserSessions,
  revokeSession,
  revokeOtherSessions,
  updateLastActive,
};
