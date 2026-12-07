const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    interviewType: {
      type: String,
      enum: ["technical", "hr", "behavioral", "coding", "managerial", "final"],
      default: "technical",
    },

    scheduledAt: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 15,
      max: 240,
      default: 30,
    },

    meetingLink: {
      type: String,
      default: "",
    },

    notes: {
      type: String,
      default: "",
      maxl: 3000,
    },

    officialMessage: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },

    officialMessageSubject: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },

    officialMessageType: {
      type: String,
      enum: [
        "interview_scheduled",
        "interview_rescheduled",
        "interview_cancelled",
        "feedback_released",
      ],
      default: null,
    },

    officialMessageStatus: {
      type: String,
      enum: ["none", "draft", "sending", "sent"],
      default: "none",
    },

    officialMessageSentAt: {
      type: Date,
      default: null,
    },

    officialMessageSentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    statusHistory: [
      {
        status: {
          type: String,
          enum: [
            "scheduled",
            "confirmed",
            "in_progress",
            "completed",
            "cancelled",
          ],
          required: true,
        },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
        remarks: {
          type: String,
          default: "",
        },
      },
    ],

    status: {
      type: String,
      enum: ["scheduled", "confirmed", "in_progress", "completed", "cancelled"],
      default: "scheduled",
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.Interview || mongoose.model("Interview", interviewSchema);
