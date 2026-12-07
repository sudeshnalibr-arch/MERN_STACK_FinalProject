
const mongoose = require("mongoose");

const mockInterviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      required: true,
      trim: true,
    },

    experienceLevel: {
      type: String,
      enum: ["fresher", "junior", "mid", "senior"],
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    questionType: {
      type: String,
      enum: ["technical", "behavioral", "mixed"],
      default: "mixed",
    },

    totalQuestions: {
      type: Number,
      required: true,
      min: 3,
      max: 20,
    },

    status: {
      type: String,
      enum: ["scheduled", "in-progress", "completed", "cancelled"],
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

    duration: {
      type: Number,
      default: 0,
    },

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    overallFeedback: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.MockInterview ||
  mongoose.model("MockInterview", mockInterviewSchema);
