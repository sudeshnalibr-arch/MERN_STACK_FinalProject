const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
    },

    coverLetter: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "applied",
        "reviewing",
        "shortlisted",
        "interview",
        "rejected",
        "accepted",
        "withdrawn",
      ],
      default: "applied",
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    recruiterNotes: {
      type: String,
      default: "",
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
      enum: ["candidate_selected", "candidate_rejected"],
      default: null,
    },

    officialMessageStatus: {
      type: String,
      enum: ["none", "draft", "sent"],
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
  },
  { timestamps: true },
);

// A candidate can apply only once for a particular job.
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

module.exports =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
