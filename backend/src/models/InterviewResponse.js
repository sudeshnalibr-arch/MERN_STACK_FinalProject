
const mongoose = require("mongoose");

const interviewResponseSchema = new mongoose.Schema(
  {
    mockInterviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MockInterview",
      required: true,
    },

    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewQuestion",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    answer: {
      type: String,
      required: true,
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    feedback: {
      correctness: {
        type: String,
        default: "",
      },
      technicalAccuracy: {
        type: String,
        default: "",
      },
      clarity: {
        type: String,
        default: "",
      },
      completeness: {
        type: String,
        default: "",
      },
      suggestedAnswer: {
        type: String,
        default: "",
      },
    },

    strengths: [{
      type: String,
    }],

    improvements: [{
      type: String,
    }],

    answeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

interviewResponseSchema.index(
  {
    mockInterviewId: 1,
    questionId: 1,
    userId: 1,
  },
  { unique: true }
);

module.exports =
  mongoose.models.InterviewResponse ||
  mongoose.model("InterviewResponse", interviewResponseSchema);
