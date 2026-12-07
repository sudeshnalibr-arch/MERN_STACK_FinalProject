
const mongoose = require("mongoose");

const assessmentQuestionSchema = new mongoose.Schema(
  {
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
    },

    question: {
      type: String,
      required: true,
    },

    questionType: {
      type: String,
      enum: ["mcq", "multiple-select", "true-false", "descriptive", "coding"],
      default: "mcq",
    },

    options: [{
      text: {
        type: String,
        required: true,
      },
    }],

    correctAnswers: [{
      type: String,
    }],

    explanation: {
      type: String,
      default: "",
    },

    marks: {
      type: Number,
      default: 1,
      min: 0,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

assessmentQuestionSchema.index({ assessmentId: 1, order: 1 });

module.exports =
  mongoose.models.AssessmentQuestion ||
  mongoose.model("AssessmentQuestion", assessmentQuestionSchema);
