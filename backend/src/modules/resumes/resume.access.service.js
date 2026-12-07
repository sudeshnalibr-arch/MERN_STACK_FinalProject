
const PDFDocument = require("pdfkit");

const { Resume, Application, Job } = require("../../models");
const AppError = require("../../utils/ApiError");

// Check whether the user is allowed to access the Resume Library.
const validateAccessRole = (user) => {
  if (!user || !["admin", "recruiter"].includes(user.role)) {
    throw new AppError("You are not authorized to access the Resume Library", 403);
  }
};

// Get job IDs owned by a recruiter.
const getRecruiterJobIds = async (recruiterId) => {
  const jobs = await Job.find({ createdBy: recruiterId }).select("_id");

  return jobs.map((job) => job._id);
};

// Check whether a recruiter has access to a particular resume.
const canAccessResume = async (resumeId, user) => {
  validateAccessRole(user);

  // Admin can access every resume.
  if (user.role === "admin") {
    return true;
  }

  const recruiterJobIds = await getRecruiterJobIds(user._id);

  if (!recruiterJobIds.length) {
    return false;
  }

  // A recruiter can access a resume only when it was submitted
  // with an application to one of their jobs.
  const application = await Application.exists({
    jobId: { $in: recruiterJobIds },
    resumeId,
  });

  return Boolean(application);
};

// Get resumes for the admin or recruiter.
const getResumeLibrary = async (user, query = {}) => {
  validateAccessRole(user);

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter = {};

  // Recruiters can only see resumes submitted to their own jobs.
  if (user.role === "recruiter") {
    const recruiterJobIds = await getRecruiterJobIds(user._id);

    if (!recruiterJobIds.length) {
      return {
        resumes: [],
        pagination: {
          total: 0,
          page,
          limit,
          totalPages: 0,
        },
      };
    }

    const resumeIds = await Application.distinct("resumeId", {
      jobId: { $in: recruiterJobIds },
      resumeId: { $ne: null },
    });

    filter._id = { $in: resumeIds };
  }

  // Optional search by resume title, filename, or skills.
  if (query.search && query.search.trim()) {
    const searchRegex = new RegExp(query.search.trim(), "i");

    filter.$or = [
      { title: searchRegex },
      { fileName: searchRegex },
      { skills: searchRegex },
    ];
  }

  // Optional filter by resume source: upload or builder.
  if (query.source && ["upload", "builder"].includes(query.source)) {
    filter.source = query.source;
  }

  const [resumes, total] = await Promise.all([
    Resume.find(filter)
      .select("-extractedText")
      .populate({
        path: "userId",
        select: "name firstName lastName email",
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Resume.countDocuments(filter),
  ]);

  return {
    resumes,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get one resume with its candidate details.
const getResumeLibraryDetails = async (resumeId, user) => {
  const hasAccess = await canAccessResume(resumeId, user);

  if (!hasAccess) {
    throw new AppError("You are not authorized to access this resume", 403);
  }

  const resume = await Resume.findById(resumeId)
    .select("-extractedText")
    .populate({
      path: "userId",
      select: "name firstName lastName email",
    });

  if (!resume) {
    throw new AppError("Resume not found", 404);
  }

  return resume;
};

// Generate a PDF for a Resume Builder resume.
// This is separate from the candidate-only PDF download service.
const generateAccessibleBuilderPdf = async (resume) => {
  const builderData = resume.builderData;

  if (!builderData) {
    throw new AppError("Resume builder data not found", 404);
  }

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));

      doc.on("end", () => {
        resolve({
          buffer: Buffer.concat(chunks),
          fileName: `${resume.title || "resume"}.pdf`,
        });
      });

      doc.on("error", reject);

      const personalInfo = builderData.personalInfo || {};

      doc.fontSize(22).font("Helvetica-Bold")
        .text(personalInfo.fullName || "Candidate");

      doc.moveDown(0.5);
      doc.fontSize(10).font("Helvetica");

      [
        personalInfo.email,
        personalInfo.phone,
        personalInfo.location,
        personalInfo.website,
        personalInfo.linkedInUrl,
        personalInfo.githubUrl,
      ]
        .filter(Boolean)
        .forEach((value) => doc.text(String(value)));

      if (builderData.headline) {
        doc.moveDown();
        doc.fontSize(13).font("Helvetica-Bold").text("Professional Headline");
        doc.fontSize(10).font("Helvetica").text(builderData.headline);
      }

      if (builderData.summary) {
        doc.moveDown();
        doc.fontSize(13).font("Helvetica-Bold").text("Professional Summary");
        doc.fontSize(10).font("Helvetica").text(builderData.summary);
      }

      const writeSection = (heading, items, formatter) => {
        if (!Array.isArray(items) || !items.length) return;

        doc.moveDown();
        doc.fontSize(13).font("Helvetica-Bold").text(heading);
        doc.moveDown(0.3);

        items.forEach((item) => {
          doc.fontSize(10).font("Helvetica");
          doc.text(formatter(item));
          doc.moveDown(0.4);
        });
      };

      const skills = builderData.skills || [];

      if (skills.length) {
        doc.moveDown();
        doc.fontSize(13).font("Helvetica-Bold").text("Skills");
        doc.fontSize(10).font("Helvetica")
          .text(skills.join(", "));
      }

      writeSection(
        "Education",
        builderData.education,
        (item) =>
          [
            item.degree,
            item.fieldOfStudy,
            item.institution,
            item.startDate,
            item.endDate,
          ]
            .filter(Boolean)
            .join(" | ")
      );

      writeSection(
        "Experience",
        builderData.experience,
        (item) =>
          [
            item.jobTitle,
            item.company,
            item.location,
            item.startDate,
            item.endDate,
            item.description,
          ]
            .filter(Boolean)
            .join("\n")
      );

      writeSection(
        "Projects",
        builderData.projects,
        (item) =>
          [
            item.name,
            item.description,
            item.technologies,
            item.projectUrl,
          ]
            .filter(Boolean)
            .join("\n")
      );

      writeSection(
        "Certifications",
        builderData.certifications,
        (item) =>
          [
            item.name,
            item.issuingOrganization,
            item.issueDate,
          ]
            .filter(Boolean)
            .join(" | ")
      );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// Download a resume.
// Uploaded resumes use their stored file URL.
// Builder resumes are generated as PDFs.
const downloadAccessibleResume = async (resumeId, user) => {
  const hasAccess = await canAccessResume(resumeId, user);

  if (!hasAccess) {
    throw new AppError("You are not authorized to download this resume", 403);
  }

  const resume = await Resume.findById(resumeId).select("+extractedText");

  if (!resume) {
    throw new AppError("Resume not found", 404);
  }

  if (resume.source === "builder") {
    return generateAccessibleBuilderPdf(resume);
  }

  if (!resume.fileUrl) {
    throw new AppError("Resume file is not available", 404);
  }

  return {
    fileUrl: resume.fileUrl,
    fileName: resume.fileName,
  };
};

module.exports = {
  getResumeLibrary,
  getResumeLibraryDetails,
  downloadAccessibleResume,
};
