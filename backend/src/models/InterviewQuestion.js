
const mongoose = require("mongoose");

const interviewQuestionSchema = new mongoose.Schema(
  {
    mockInterviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockInterview",
      required: true,
    },

    question: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["technical", "behavioral", "mixed"],
      default: "technical",
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    expectedAnswer: {
      type: String,
      default: "",
    },

    order: {
      type: Number,
      required: true,
    },

    hints: [{
      type: String,
    }],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    isAIGenerated: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.InterviewQuestion ||
  mongoose.model("InterviewQuestion", interviewQuestionSchema);
