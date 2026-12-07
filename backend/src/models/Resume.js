
const mongoose = require("mongoose");

const personalInfoSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, required: true },
    email: { type: String, trim: true, lowercase: true, required: true },
    phone: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    website: { type: String, trim: true, default: "" },
    linkedInUrl: { type: String, trim: true, default: "" },
    githubUrl: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, required: true },
    institution: { type: String, trim: true, required: true },
    fieldOfStudy: { type: String, trim: true, default: "" },
    startYear: { type: Number, min: 1900, max: 2100 },
    endYear: { type: Number, min: 1900, max: 2100 },
    description: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, trim: true, required: true },
    company: { type: String, trim: true, required: true },
    location: { type: String, trim: true, default: "" },
    employmentType: { type: String, trim: true, default: "" },
    startDate: { type: String, trim: true, default: "" },
    endDate: { type: String, trim: true, default: "" },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    description: { type: String, trim: true, default: "" },
    technologies: [{ type: String, trim: true }],
    projectUrl: { type: String, trim: true, default: "" },
    startDate: { type: String, trim: true, default: "" },
    endDate: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    issuingOrganization: { type: String, trim: true, default: "" },
    issueDate: { type: String, trim: true, default: "" },
    credentialUrl: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const builderDataSchema = new mongoose.Schema(
  {
    personalInfo: {
      type: personalInfoSchema,
      required: true,
    },

    headline: {
      type: String,
      trim: true,
      default: "",
    },

    summary: {
      type: String,
      trim: true,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    education: {
      type: [educationSchema],
      default: [],
    },

    experience: {
      type: [experienceSchema],
      default: [],
    },

    projects: {
      type: [projectSchema],
      default: [],
    },

    certifications: {
      type: [certificationSchema],
      default: [],
    },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    source: {
      type: String,
      enum: ["upload", "builder"],
      default: "upload",
      required: true,
    },

    title: {
      type: String,
      trim: true,
      default: "",
    },

    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    fileUrl: {
      type: String,
      default: null,
    },

    publicId: {
      type: String,
      default: null,
    },

    fileType: {
      type: String,
      enum: ["pdf", "doc", "docx"],
      required: true,
    },

    fileSize: {
      type: Number,
      default: 0,
    },

    extractedText: {
      type: String,
      default: "",
      select: false,
    },

    skills: {
      type: [String],
      default: [],
    },

    parsedAt: {
      type: Date,
      default: null,
    },

    builderData: {
      type: builderDataSchema,
      default: undefined,
    },

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, createdAt: -1 });

module.exports =
  mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
