
const path = require("path");
const PDFDocument = require("pdfkit");

const {
  User,
  Resume,
  CandidateProfile,
} = require("../../models");

const {
  uploadResume,
  deleteFile,
} = require("../../services/fileUpload.service");

const { parseResume } = require("./resume.parser");
const logger = require("../../logger/logger");

const MAX_RESUMES = 5;

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateCandidate = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw createError("User not found", 404);
  }

  if (user.role !== "candidate") {
    throw createError("Only candidates can manage resumes", 403);
  }

  if (!user.isActive) {
    throw createError("Your account is inactive", 403);
  }

  return user;
};

const ensureResumeCapacity = async (userId) => {
  const count = await Resume.countDocuments({ userId });

  if (count >= MAX_RESUMES) {
    throw createError(
      `You can save a maximum of ${MAX_RESUMES} resumes. Delete an existing resume before adding another.`,
      409
    );
  }

  return count;
};

const updateCandidateSkills = async (userId, skills = []) => {
  if (!skills.length) return;

  await CandidateProfile.findOneAndUpdate(
    { userId },
    {
      $addToSet: {
        skills: { $each: skills },
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );
};

/**
 * Upload an existing resume.
 */
const uploadCandidateResume = async (userId, file) => {
  await validateCandidate(userId);

  if (!file || !file.buffer || !file.originalname) {
    throw createError("Please upload a valid resume", 400);
  }

  await ensureResumeCapacity(userId);

  // Parse before uploading to Cloudinary.
  const parsedData = await parseResume(file);

  const fileType = path
    .extname(file.originalname)
    .replace(".", "")
    .toLowerCase();

  let cloudinaryResult;

  try {
    cloudinaryResult = await uploadResume(file);

    const existingCount = await Resume.countDocuments({ userId });

    const resume = await Resume.create({
      userId,
      source: "upload",
      title: path.parse(file.originalname).name,
      fileName: file.originalname,
      publicId: cloudinaryResult.publicId,
      fileUrl: cloudinaryResult.url,
      fileType,
      fileSize: cloudinaryResult.size || file.size || file.buffer.length,
      extractedText: parsedData.extractedText,
      skills: parsedData.skills,
      parsedAt: parsedData.parsedAt,
      isDefault: existingCount === 0,
    });

    await updateCandidateSkills(userId, parsedData.skills);

    logger.info("Candidate resume uploaded successfully", {
      userId: userId.toString(),
      resumeId: resume._id.toString(),
    });

    return resume;
  } catch (error) {
    if (cloudinaryResult?.publicId) {
      try {
        await deleteFile(cloudinaryResult.publicId, "raw");
      } catch (cleanupError) {
        logger.error("Resume upload cleanup failed", {
          publicId: cloudinaryResult.publicId,
          error: cleanupError.message,
        });
      }
    }

    throw error;
  }
};

/**
 * Get candidate resumes.
 */
const getCandidateResumes = async (
  userId,
  { page = 1, limit = 10 }
) => {
  await validateCandidate(userId);

  const currentPage = Number(page);
  const pageSize = Number(limit);

  const skip = (currentPage - 1) * pageSize;

  const [resumes, total] = await Promise.all([
    Resume.find({ userId })
      .select("-extractedText")
      .sort({ isDefault: -1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),

    Resume.countDocuments({ userId }),
  ]);

  return {
    resumes,
    pagination: {
      total,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

/**
 * Get one resume.
 */
const getResumeById = async (userId, resumeId) => {
  await validateCandidate(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    userId,
  }).select("-extractedText");

  if (!resume) {
    throw createError("Resume not found", 404);
  }

  return resume;
};

/**
 * Get extracted resume text.
 */
const getResumeText = async (userId, resumeId) => {
  await validateCandidate(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    userId,
  }).select("+extractedText fileName skills parsedAt");

  if (!resume) {
    throw createError("Resume not found", 404);
  }

  return resume;
};

/**
 * Create a resume using Resume Builder.
 */
const createBuilderResume = async (userId, payload) => {
  const user = await validateCandidate(userId);

  await ensureResumeCapacity(userId);

  const existingCount = await Resume.countDocuments({ userId });

  const { title, builderData } = payload;

  const skills = [
    ...new Set(
      (builderData.skills || []).map((skill) => skill.trim())
    ),
  ];

  const resume = await Resume.create({
    userId,
    source: "builder",
    title,
    fileName: `${title}.pdf`,
    fileType: "pdf",
    fileSize: 0,
    skills,
    builderData,
    isDefault: existingCount === 0,
  });

  await updateCandidateSkills(userId, skills);

  logger.info("Builder resume created successfully", {
    userId: user._id.toString(),
    resumeId: resume._id.toString(),
  });

  return resume;
};

/**
 * Update a builder-created resume.
 */
const updateBuilderResume = async (userId, resumeId, payload) => {
  await validateCandidate(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    userId,
    source: "builder",
  });

  if (!resume) {
    throw createError("Builder resume not found", 404);
  }

  if (payload.title !== undefined) {
    resume.title = payload.title;
    resume.fileName = `${payload.title}.pdf`;
  }

  if (payload.builderData !== undefined) {
    resume.builderData = payload.builderData;

    resume.skills = [
      ...new Set(
        (payload.builderData.skills || []).map((skill) =>
          skill.trim()
        )
      ),
    ];

    await updateCandidateSkills(userId, resume.skills);
  }

  resume.fileSize = 0;

  await resume.save();

  logger.info("Builder resume updated successfully", {
    userId: userId.toString(),
    resumeId: resumeId.toString(),
  });

  return resume;
};

/**
 * Set a resume as the candidate's default resume.
 */
const setDefaultResume = async (userId, resumeId) => {
  await validateCandidate(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    userId,
  });

  if (!resume) {
    throw createError("Resume not found", 404);
  }

  await Resume.updateMany(
    { userId },
    { $set: { isDefault: false } }
  );

  resume.isDefault = true;
  await resume.save();

  return resume;
};

/**
 * Delete a resume and promote another if it was the default.
 */
const deleteCandidateResume = async (userId, resumeId) => {
  await validateCandidate(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    userId,
  });

  if (!resume) {
    throw createError("Resume not found", 404);
  }

  // Only uploaded resumes have a Cloudinary file.
  if (resume.source === "upload" && resume.publicId) {
    await deleteFile(resume.publicId, "raw");
  }

  await Resume.findByIdAndDelete(resumeId);

  if (resume.isDefault) {
    const nextResume = await Resume.findOne({ userId })
      .sort({ createdAt: -1 });

    if (nextResume) {
      nextResume.isDefault = true;
      await nextResume.save();
    }
  }

  logger.info("Candidate resume deleted successfully", {
    userId: userId.toString(),
    resumeId: resumeId.toString(),
  });

  return true;
};

/**
 * Generate a PDF from builder data.
 */
const generateBuilderPdf = async (userId, resumeId) => {
  await validateCandidate(userId);

  const resume = await Resume.findOne({
    _id: resumeId,
    userId,
    source: "builder",
  });

  if (!resume || !resume.builderData) {
    throw createError("Builder resume not found", 404);
  }

  const data = resume.builderData.toObject
    ? resume.builderData.toObject()
    : resume.builderData;

  const doc = new PDFDocument({
    size: "A4",
    margins: {
      top: 45,
      bottom: 45,
      left: 50,
      right: 50,
    },
    bufferPages: true,
  });

  const chunks = [];

  const pdfBuffer = new Promise((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const addSection = (heading) => {
    doc.moveDown(0.8);
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor("#047857")
      .text(heading.toUpperCase());

    doc.moveDown(0.35);
    doc
      .moveTo(50, doc.y)
      .lineTo(545, doc.y)
      .strokeColor("#D1D5DB")
      .stroke();

    doc.moveDown(0.5);
  };

  const addItem = (heading, subheading, description) => {
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#111827")
      .text(heading);

    if (subheading) {
      doc
        .font("Helvetica-Oblique")
        .fontSize(9)
        .fillColor("#4B5563")
        .text(subheading);
    }

    if (description) {
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#374151")
        .text(description, { lineGap: 3 });
    }

    doc.moveDown(0.6);
  };

  const personal = data.personalInfo || {};

  // Header
  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor("#111827")
    .text(personal.fullName || "Candidate", {
      align: "center",
    });

  doc.moveDown(0.3);

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#4B5563")
    .text(
      [
        personal.email,
        personal.phone,
        personal.location,
      ].filter(Boolean).join(" | "),
      { align: "center" }
    );

  const links = [
    personal.website,
    personal.linkedInUrl,
    personal.githubUrl,
  ].filter(Boolean);

  if (links.length) {
    doc.moveDown(0.25);
    doc
      .fontSize(8)
      .text(links.join(" | "), { align: "center" });
  }

  if (data.headline) {
    doc.moveDown(0.7);
    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor("#047857")
      .text(data.headline, { align: "center" });
  }

  // Summary
  if (data.summary) {
    addSection("Professional Summary");

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#374151")
      .text(data.summary, { lineGap: 3 });
  }

  // Skills
  if (data.skills?.length) {
    addSection("Skills");

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#374151")
      .text(data.skills.join("  |  "), { lineGap: 4 });
  }

  // Experience
  if (data.experience?.length) {
    addSection("Work Experience");

    data.experience.forEach((item) => {
      const dates = [
        item.startDate,
        item.isCurrent ? "Present" : item.endDate,
      ].filter(Boolean).join(" - ");

      addItem(
        item.jobTitle,
        [item.company, item.location, dates]
          .filter(Boolean)
          .join(" | "),
        item.description
      );
    });
  }

  // Education
  if (data.education?.length) {
    addSection("Education");

    data.education.forEach((item) => {
      const years = [
        item.startYear,
        item.endYear,
      ].filter(Boolean).join(" - ");

      addItem(
        item.degree,
        [item.institution, item.fieldOfStudy, years]
          .filter(Boolean)
          .join(" | "),
        item.description
      );
    });
  }

  // Projects
  if (data.projects?.length) {
    addSection("Projects");

    data.projects.forEach((item) => {
      addItem(
        item.name,
        item.technologies?.join(", "),
        [
          item.description,
          item.projectUrl,
        ].filter(Boolean).join("\n")
      );
    });
  }

  // Certifications
  if (data.certifications?.length) {
    addSection("Certifications");

    data.certifications.forEach((item) => {
      addItem(
        item.name,
        [
          item.issuingOrganization,
          item.issueDate,
        ].filter(Boolean).join(" | "),
        item.credentialUrl
      );
    });
  }

  doc.end();

  const buffer = await pdfBuffer;

  return {
    buffer,
    fileName: `${(resume.title || "resume")
      .replace(/[^a-z0-9-_]/gi, "_")}.pdf`,
  };
};

module.exports = {
  MAX_RESUMES,
  validateCandidate,
  uploadCandidateResume,
  getCandidateResumes,
  getResumeById,
  getResumeText,
  createBuilderResume,
  updateBuilderResume,
  setDefaultResume,
  deleteCandidateResume,
  generateBuilderPdf,
};
