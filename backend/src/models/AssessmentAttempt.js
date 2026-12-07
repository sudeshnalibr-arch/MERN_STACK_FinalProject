
const mongoose = require("mongoose");

const assessmentAttemptSchema = new mongoose.Schema(
  {
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    answers: [{
      questionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AssessmentQuestion",
        required: true,
      },

      selectedAnswers: [{
        type: String,
      }],

      writtenAnswer: {
        type: String,
        default: "",
      },

      isCorrect: {
        type: Boolean,
        default: null,
      },

      marksObtained: {
        type: Number,
        default: 0,
      },
    }],

    totalMarks: {
      type: Number,
      default: 0,
    },

    obtainedMarks: {
      type: Number,
      default: 0,
    },

    percentage: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["in-progress", "submitted", "evaluated", "abandoned"],
      default: "in-progress",
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    submittedAt: {
      type: Date,
      default: null,
    },

    timeTaken: {
      type: Number,
      default: 0,
    },

    passed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

assessmentAttemptSchema.index({ assessmentId: 1, userId: 1 });

module.exports =
  mongoose.models.AssessmentAttempt ||
  mongoose.model("AssessmentAttempt", assessmentAttemptSchema);
