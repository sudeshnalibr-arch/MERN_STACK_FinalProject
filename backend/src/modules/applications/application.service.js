const { Application, Job, Resume, User } = require("../../models");

const { sendEmail } = require("../../services/email.service");

const {
  createNotification,
} = require("../notifications/notification.service");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Candidate applies for a job
const applyForJob = async (jobId, candidateId, applicationData) => {
  const { resumeId, coverLetter } = applicationData;

  // Check whether the job exists and is published.
  const job = await Job.findOne({
    _id: jobId,
    status: "published",
  });

  if (!job) {
    throw createError("Job not found or applications are closed", 404);
  }

  // Prevent the recruiter from applying to their own job.
  if (job.createdBy.toString() === candidateId.toString()) {
    throw createError("You cannot apply for your own job", 403);
  }

  // Check for an existing application.
  const existingApplication = await Application.findOne({
    jobId,
    candidateId,
  });

  if (existingApplication) {
    throw createError("You have already applied for this job", 409);
  }

  // Validate resume ownership when a resume is provided.
  if (resumeId) {
    const resume = await Resume.findOne({
      _id: resumeId,
      userId: candidateId,
    });

    if (!resume) {
      throw createError("Resume not found or does not belong to you", 404);
    }
  }

  // Create the application.
  const application = await Application.create({
    jobId,
    candidateId,
    resumeId: resumeId || undefined,
    coverLetter: coverLetter || "",
    status: "applied",
  });

  return application.populate([
    { path: "jobId", select: "title company location" },
    {
      path: "resumeId",
      select: "title fileName fileUrl fileType source",
    },
  ]);
};

// Candidate views their own applications.
const getMyApplications = async (candidateId, filters) => {
  const { page = 1, limit = 10, status } = filters;

  const query = { candidateId };

  if (status) {
    query.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [applications, totalApplications] = await Promise.all([
    Application.find(query)
      .populate("jobId", "title company location employmentType")
      .populate("resumeId", "fileName format")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    Application.countDocuments(query),
  ]);

  return {
    applications,
    pagination: {
      totalApplications,
      currentPage: Number(page),
      totalPages: Math.ceil(totalApplications / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Recruiter views applications for a particular job.
const getJobApplications = async (jobId, currentUser, filters) => {
  const job = await Job.findById(jobId);

  if (!job) {
    throw createError("Job not found", 404);
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner = job.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to view applications for this job",
      403,
    );
  }

  const { page = 1, limit = 10, status } = filters;

  const query = { jobId };

  if (status) {
    query.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [applications, totalApplications] = await Promise.all([
    Application.find(query)
      .populate("candidateId", "name email profileImage")
      .populate("resumeId", "fileName fileUrl format")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    Application.countDocuments(query),
  ]);

  return {
    applications,
    pagination: {
      totalApplications,
      currentPage: Number(page),
      totalPages: Math.ceil(totalApplications / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Get one application with ownership checks.
const getApplicationById = async (applicationId, currentUser) => {
  const application = await Application.findById(applicationId)
    .populate("jobId", "title company location createdBy")
    .populate("candidateId", "name email profileImage")
    .populate("resumeId", "fileName fileUrl format");

  if (!application) {
    throw createError("Application not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isCandidate =
    application.candidateId._id.toString() === currentUser._id.toString();

  const isRecruiter =
    application.jobId.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isCandidate && !isRecruiter) {
    throw createError("You are not allowed to view this application", 403);
  }

  return application;
};

// Recruiter updates application status.
const updateApplicationStatus = async (
  applicationId,
  updateData,
  currentUser,
) => {
  const application = await Application.findById(applicationId).populate(
    "jobId",
    "createdBy",
  );

  if (!application) {
    throw createError("Application not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isOwner =
    application.jobId.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError("You are not allowed to update this application", 403);
  }

  if (application.status === "withdrawn") {
    throw createError("A withdrawn application cannot be updated", 400);
  }

  if (["accepted", "rejected"].includes(application.status)) {
    throw createError(
      "This application has already reached a final status",
      400,
    );
  }

  application.status = updateData.status;

  if (updateData.recruiterNotes !== undefined) {
    application.recruiterNotes = updateData.recruiterNotes;
  }

  await application.save();

  return application;
};

// Recruiter saves or updates an official selection/rejection message draft.
const saveOfficialMessageDraft = async (
  applicationId,
  data,
  currentUser
) => {
  const application = await Application.findById(applicationId).populate(
    "jobId",
    "title createdBy"
  );

  if (!application) {
    throw createError("Application not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isOwner =
    application.jobId.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to send messages for this application",
      403
    );
  }

  if (application.status === "withdrawn") {
    throw createError(
      "Cannot send an official message for a withdrawn application",
      400
    );
  }

  // The application must already have its final decision.
  const expectedStatus =
    data.messageType === "candidate_selected" ? "accepted" : "rejected";

  if (application.status !== expectedStatus) {
    throw createError(
      `The application status must be "${expectedStatus}" before saving this message`,
      400
    );
  }

  if (["sending", "sent"].includes(application.officialMessageStatus)) {
    throw createError(
      "This official message is already being sent or has been sent",
      400
    );
  }

  application.officialMessageSubject = data.subject;
  application.officialMessage = data.officialMessage;
  application.officialMessageType = data.messageType;
  application.officialMessageStatus = "draft";

  await application.save();

  return {
    applicationId: application._id,
    subject: application.officialMessageSubject,
    officialMessage: application.officialMessage,
    messageType: application.officialMessageType,
    messageStatus: application.officialMessageStatus,
  };
};

// Recruiter explicitly sends the saved official message.
const sendOfficialMessage = async (applicationId, currentUser) => {
  const application = await Application.findById(applicationId)
    .populate("candidateId", "name email notificationPreferences")
    .populate("jobId", "title createdBy");

  if (!application) {
    throw createError("Application not found", 404);
  }

  // Check recruiter ownership or admin access.
  const isAdmin = currentUser.role === "admin";

  const isOwner =
    application.jobId.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to send messages for this application",
      403
    );
  }

  // Only a saved draft can be sent.
  if (application.officialMessageStatus !== "draft") {
    throw createError(
      "Please save an official message draft before sending",
      400
    );
  }

  if (
    !application.officialMessageSubject ||
    !application.officialMessage
  ) {
    throw createError("Message subject and body are required", 400);
  }

  const candidate = application.candidateId;

  if (!candidate) {
    throw createError("Candidate not found", 404);
  }

  // Check that the application decision matches the message type.
  const expectedStatus =
    application.officialMessageType === "candidate_selected"
      ? "accepted"
      : "rejected";

  if (application.status !== expectedStatus) {
    throw createError(
      "Application status does not match the official message type",
      400
    );
  }

  const shouldSendEmail =
    candidate.notificationPreferences?.email !== false;

  if (shouldSendEmail && !candidate.email) {
    throw createError("Candidate email address is not available", 400);
  }

  // Atomically claim the draft to prevent two simultaneous send requests.
  const claimedApplication = await Application.findOneAndUpdate(
    {
      _id: applicationId,
      officialMessageStatus: "draft",
    },
    {
      $set: {
        officialMessageStatus: "sending",
      },
    },
    { new: true }
  );

  if (!claimedApplication) {
    throw createError(
      "This message is already being sent or has already been sent",
      409
    );
  }

  try {
    const subject = application.officialMessageSubject;
    const message = application.officialMessage;
    const jobTitle = application.jobId?.title || "the position";

    // Send email only if the candidate has enabled email notifications.
    if (shouldSendEmail) {
      const safeCandidateName = escapeHtml(candidate.name || "Candidate");
      const safeJobTitle = escapeHtml(jobTitle);
      const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

      const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <p>Dear ${safeCandidateName},</p>

          <p>${safeMessage}</p>

          <p>
            <strong>Position:</strong> ${safeJobTitle}
          </p>

          <p>Regards,<br />TalentAI Recruitment Team</p>
        </div>
      `;

      await sendEmail({
        to: candidate.email,
        subject,
        html,
        text: `Dear ${candidate.name || "Candidate"},\n\n${message}\n\nPosition: ${jobTitle}\n\nRegards,\nTalentAI Recruitment Team`,
      });
    }

    // Mark the message as sent.
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      {
        $set: {
          officialMessageStatus: "sent",
          officialMessageSentAt: new Date(),
          officialMessageSentBy: currentUser._id,
        },
      },
      { new: true }
    );

    // Create an in-app notification.
    // Notification service handles the candidate's application preference.
    let notificationCreated = false;

    try {
      const notification = await createNotification({
        recipientId: candidate._id,
        senderId: currentUser._id,
        type: "application",
        title: subject,
        message,
        relatedId: application._id,
        relatedModel: "Application",
      });

      notificationCreated = Boolean(notification);
    } catch (notificationError) {
      // Email may already have been sent, so do not reset the message to draft.
      console.error(
        "Application notification creation failed:",
        notificationError.message
      );
    }

    return {
      applicationId: updatedApplication._id,
      subject,
      messageType: updatedApplication.officialMessageType,
      messageStatus: updatedApplication.officialMessageStatus,
      sentAt: updatedApplication.officialMessageSentAt,
      emailSent: shouldSendEmail,
      notificationCreated,
    };
  } catch (error) {
    // If sending fails, allow the recruiter to retry the draft.
    await Application.findOneAndUpdate(
      {
        _id: applicationId,
        officialMessageStatus: "sending",
      },
      {
        $set: {
          officialMessageStatus: "draft",
        },
      }
    );

    throw error;
  }
};

// Candidate withdraws their application.
const withdrawApplication = async (applicationId, candidateId) => {
  const application = await Application.findOne({
    _id: applicationId,
    candidateId,
  });

  if (!application) {
    throw createError("Application not found", 404);
  }

  if (["accepted", "rejected"].includes(application.status)) {
    throw createError(
      "You cannot withdraw an application with a final decision",
      400,
    );
  }

  if (application.status === "withdrawn") {
    throw createError("Application has already been withdrawn", 400);
  }

  application.status = "withdrawn";

  await application.save();

  return application;
};

// Admin views all applications.
// Recruiter views applications only for their own jobs.
const getApplications = async (currentUser, filters) => {
  const { page = 1, limit = 10, status, search } = filters;

  const isAdmin = currentUser.role === "admin";

  // Base query.
  const query = {};

  // Restrict recruiters to applications for their own jobs.
  if (!isAdmin) {
    const recruiterJobs = await Job.find({
      createdBy: currentUser._id,
    }).select("_id");

    const jobIds = recruiterJobs.map((job) => job._id);

    query.jobId = { $in: jobIds };
  }

  // Filter by application status.
  if (status) {
    query.status = status;
  }

  // Search by candidate name/email or job title.
  if (search && search.trim()) {
    const searchRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    const [matchingCandidates, matchingJobs] = await Promise.all([
      User.find({
        $or: [{ name: searchRegex }, { email: searchRegex }],
      }).select("_id"),

      Job.find({
        title: searchRegex,
      }).select("_id"),
    ]);

    const candidateIds = matchingCandidates.map((candidate) => candidate._id);

    const matchingJobIds = matchingJobs.map((job) => job._id);

    query.$or = [
      { candidateId: { $in: candidateIds } },
      { jobId: { $in: matchingJobIds } },
    ];
  }

  const pageNumber = Number(page);
  const pageSize = Number(limit);
  const skip = (pageNumber - 1) * pageSize;

  const [applications, totalApplications] = await Promise.all([
    Application.find(query)
      .populate("candidateId", "name email profileImage")
      .populate("jobId", "title company location createdBy")
      .populate("resumeId", "fileName fileUrl format")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),

    Application.countDocuments(query),
  ]);

  return {
    applications,
    pagination: {
      totalApplications,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalApplications / pageSize),
      pageSize,
    },
  };
};

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
  getApplications,
  saveOfficialMessageDraft,
  sendOfficialMessage,
};
