const mongoose = require("mongoose");

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    headline: {
      type: String,
      trim: true,
      default: "",
    },

    summary: {
      type: String,
      default: "",
    },

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    experienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },

    currentLocation: {
      type: String,
      trim: true,
      default: "",
    },

    bio: {
      type: String,
      trim: true,
      max: 1000,
      default: "",
    },

    education: [
      {
        degree: String,
        institution: String,
        fieldOfStudy: String,
        startYear: Number,
        endYear: Number,
      },
    ],

    currentLocation: {
      type: String,
      default: "",
    },

    preferredJobRoles: [
      {
        type: String,
      },
    ],

    portfolioUrl: {
      type: String,
      default: "",
    },

    linkedInUrl: {
      type: String,
      default: "",
    },

    githubUrl: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.CandidateProfile ||
  mongoose.model("CandidateProfile", candidateProfileSchema);
