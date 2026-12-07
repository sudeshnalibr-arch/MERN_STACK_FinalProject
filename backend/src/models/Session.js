
const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Store the hashed refresh token, never the original token.
    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
    },

    deviceName: {
      type: String,
      default: "Unknown Device",
      trim: true,
    },

    browser: {
      type: String,
      default: "Unknown Browser",
      trim: true,
    },

    operatingSystem: {
      type: String,
      default: "Unknown OS",
      trim: true,
    },

    ipAddress: {
      type: String,
      default: null,
    },

    location: {
      type: String,
      default: null,
    },

    loginAt: {
      type: Date,
      default: Date.now,
    },

    lastActiveAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Efficiently retrieve a user's sessions.
sessionSchema.index({ userId: 1, revokedAt: 1, lastActiveAt: -1 });

// Automatically remove expired session documents.
// Refresh-token validation must still check expiration and revocation.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session =
  mongoose.models.Session ||
  mongoose.model("Session", sessionSchema);

module.exports = Session;
