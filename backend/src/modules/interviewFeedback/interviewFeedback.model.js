const mongoose = require("mongoose");

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
      required: true,
      unique: true,
    },

    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reviewerId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
},
candidateId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
},

    // Candidate-visible scores
    scores: {
      technicalSkills: { type: Number, min: 0, max: 10 },
      communicationSkills: { type: Number, min: 0, max: 10 },
      problemSolving: { type: Number, min: 0, max: 10 },
      confidence: { type: Number, min: 0, max: 10 },
    },

    // Candidate-visible feedback
    strengths: {
      type: String,
      default: "",
    },

    weaknesses: {
      type: String,
      default: "",
    },

    improvementSuggestions: {
      type: String,
      default: "",
    },

    overallScore: {
      type: Number,
      min: 0,
      max: 10,
    },

    // Private internal evaluation
    internalEvaluation: {
      hiringRecommendation: {
        type: String,
        enum: ["strong-hire", "hire", "hold", "reject"],
      },

      recruiterNotes: {
        type: String,
        default: "",
      },

      internalComments: {
        type: String,
        default: "",
      },
    },

    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
    },

    candidateVisibility: {
      type: String,
      enum: ["private", "released"],
      default: "private",
    },

    submittedAt: {
      type: Date,
      default: null,
    },

    releasedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewFeedbackModel", interviewFeedbackSchema);