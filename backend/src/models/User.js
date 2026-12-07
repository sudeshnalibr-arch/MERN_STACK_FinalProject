const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["candidate", "recruiter", "interviewer", "admin"],
      default: "candidate",
    },

    profileImage: {
      type: String,
      default: null,
    },

    profileImagePublicId: {
      type: String,
      default: null,
    },

    phone: {
      type: String,
      default: null,
    },

    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    refreshToken: {
      type: String,
      select: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    notificationPreferences: {
      email: {
        type: Boolean,
        default: true,
      },
      interview: {
        type: Boolean,
        default: true,
      },
      application: {
        type: Boolean,
        default: true,
      },
      platform: {
        type: Boolean,
        default: false,
      },
    },

    emailVerificationOtp: {
      type: String,
      select: false,
      default: null,
    },
    emailVerificationOtpExpires: {
      type: Date,
      select: false,
      default: null,
    },
    emailVerificationAttempts: {
      type: Number,
      default: 0,
    },
    emailVerificationLastSentAt: {
      type: Date,
      default: null,
    },

    lastSeen: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
