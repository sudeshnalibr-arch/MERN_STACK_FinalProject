
const mongoose = require("mongoose");

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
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

    technicalScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },

    communicationScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },

    problemSolvingScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },

    overallScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },

    strengths: [{
      type: String,
      trim: true,
    }],

    weaknesses: [{
      type: String,
      trim: true,
    }],

    comments: {
      type: String,
      default: "",
      trim: true,
    },

    recommendation: {
      type: String,
      enum: ["strong-hire", "hire", "hold", "reject"],
      default: "hold",
    },
  },
  { timestamps: true }
);

  interviewFeedbackSchema.index(
  { interviewId: 1 },
  { unique: true }
);


module.exports =
  mongoose.models.InterviewFeedback ||
  mongoose.model("InterviewFeedback", interviewFeedbackSchema);
