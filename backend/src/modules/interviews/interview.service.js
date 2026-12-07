
const {
  Interview,
  Application,
  User,
} = require("../../models");

const { sendEmail } = require("../../services/email.service");

const { createNotification } = require("../notifications/notification.service");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Escape HTML characters before inserting message content into an email.
const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const getEndTime = (start, duration) =>
  new Date(new Date(start).getTime() + duration * 60 * 1000);

// Check whether a candidate or interviewer has an overlapping interview.
const checkInterviewConflict = async ({
  candidateId,
  interviewerId,
  scheduledAt,
  duration,
  excludeInterviewId,
}) => {
  const start = new Date(scheduledAt);
  const end = getEndTime(start, duration);

  const query = {
    status: { $in: ["scheduled", "confirmed"] },
    scheduledAt: {
      $lt: end,
    },
  };

  if (excludeInterviewId) {
    query._id = { $ne: excludeInterviewId };
  }

  const overlappingInterviews = await Interview.find(query);

  const hasConflict = overlappingInterviews.some((interview) => {
    const existingStart = new Date(interview.scheduledAt);
    const existingEnd = getEndTime(
      existingStart,
      interview.duration
    );

    const overlaps =
      start < existingEnd && end > existingStart;

    const sameCandidate =
      interview.candidateId.toString() ===
      candidateId.toString();

    const sameInterviewer =
      interview.interviewerId.toString() ===
      interviewerId.toString();

    return overlaps && (sameCandidate || sameInterviewer);
  });

  if (hasConflict) {
    throw createError(
      "The candidate or interviewer already has an interview during this time",
      409
    );
  }
};

// Create an interview.
const createInterview = async (data, currentUser) => {
  const application = await Application.findById(
    data.applicationId
  ).populate("jobId", "title createdBy");

  if (!application) {
    throw createError("Application not found", 404);
  }

  if (["rejected", "withdrawn"].includes(application.status)) {
    throw createError(
      "Cannot schedule an interview for this application",
      400
    );
  }

  // Verify that the recruiter owns the job.
  const isAdmin = currentUser.role === "admin";

  if (
    !isAdmin &&
    application.jobId.createdBy.toString() !==
      currentUser._id.toString()
  ) {
    throw createError(
      "You cannot schedule an interview for this application",
      403
    );
  }

  const interviewer = await User.findOne({
    _id: data.interviewerId,
    role: "interviewer",
    isActive: true,
  });

  if (!interviewer) {
    throw createError("Active interviewer not found", 404);
  }

  await checkInterviewConflict({
    candidateId: application.candidateId,
    interviewerId: data.interviewerId,
    scheduledAt: data.scheduledAt,
    duration: data.duration,
  });

  const interview = await Interview.create({
    applicationId: application._id,
    jobId: application.jobId._id,
    candidateId: application.candidateId,
    interviewerId: data.interviewerId,
    createdBy: currentUser._id,

    title: data.title || `${data.interviewType} Interview`,
    interviewType: data.interviewType,

    scheduledAt: data.scheduledAt,
    duration: data.duration,

    meetingLink: data.meetingLink || "",
    notes: data.notes || "",

    status: "scheduled",
  });

  return interview.populate([
    { path: "candidateId", select: "name email" },
    { path: "interviewerId", select: "name email" },
    { path: "jobId", select: "title" },
  ]);
};

// Get interviews visible to the logged-in user.
const getMyInterviews = async (currentUser, filters) => {
  const {
    page = 1,
    limit = 10,
    status,
    interviewType,
    from,
    to,
    sortOrder = "asc",
  } = filters;

  const query = {};

  if (currentUser.role === "candidate") {
    query.candidateId = currentUser._id;
  } else if (currentUser.role === "interviewer") {
    query.interviewerId = currentUser._id;
  } else if (currentUser.role === "recruiter") {
    query.createdBy = currentUser._id;
  }
  // Admin can see all interviews.

  if (status) {
    query.status = status;
  }

  if (interviewType) {
    query.interviewType = interviewType;
  }

  if (from || to) {
    query.scheduledAt = {};

    if (from) {
      query.scheduledAt.$gte = new Date(from);
    }

    if (to) {
      query.scheduledAt.$lte = new Date(to);
    }
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [interviews, totalInterviews] = await Promise.all([
    Interview.find(query)
      .populate("candidateId", "name email")
      .populate("interviewerId", "name email")
      .populate("jobId", "title company")
      .sort({ scheduledAt: sortOrder === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(Number(limit)),

    Interview.countDocuments(query),
  ]);

  return {
    interviews,
    pagination: {
      totalInterviews,
      currentPage: Number(page),
      totalPages: Math.ceil(totalInterviews / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Get one interview with access control.
const getInterviewById = async (interviewId, currentUser) => {
  const interview = await Interview.findById(interviewId)
    .populate("candidateId", "name email")
    .populate("interviewerId", "name email")
    .populate("jobId", "title company")
    .populate("applicationId");

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const userId = currentUser._id.toString();

  const isAdmin = currentUser.role === "admin";

  const isCandidate =
    currentUser.role === "candidate" &&
    interview.candidateId._id.toString() === userId;

  const isInterviewer =
    currentUser.role === "interviewer" &&
    interview.interviewerId._id.toString() === userId;

  const isRecruiter =
    currentUser.role === "recruiter" &&
    interview.createdBy.toString() === userId;

  if (
    !isAdmin &&
    !isCandidate &&
    !isInterviewer &&
    !isRecruiter
  ) {
    throw createError(
      "You are not authorized to view this interview",
      403
    );
  }

  // Candidate receives only candidate-safe interview information.
  if (isCandidate) {
    return {
      _id: interview._id,
      title: interview.title,
      interviewType: interview.interviewType,
      scheduledAt: interview.scheduledAt,
      duration: interview.duration,
      meetingLink: interview.meetingLink,
      status: interview.status,
      startedAt: interview.startedAt,
      completedAt: interview.completedAt,
      interviewerId: interview.interviewerId,
      jobId: interview.jobId,
      createdAt: interview.createdAt,
      updatedAt: interview.updatedAt,
    };
  }

  // Admin, recruiter and interviewer can receive internal interview details.
  return interview;
};

// Update an interview.
const updateInterview = async (
  interviewId,
  updateData,
  currentUser
) => {
  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isCreator =
    interview.createdBy.toString() ===
    currentUser._id.toString();

  if (!isAdmin && !isCreator) {
    throw createError(
      "Only the interview creator or admin can update this interview",
      403
    );
  }

  if (
    ["completed", "cancelled"].includes(interview.status)
  ) {
    throw createError(
      "Completed or cancelled interviews cannot be updated",
      409
    );
  }

  const nextInterviewerId =
    updateData.interviewerId || interview.interviewerId;

  const nextScheduledAt =
    updateData.scheduledAt || interview.scheduledAt;

  const nextDuration =
    updateData.duration || interview.duration;

  if (updateData.interviewerId) {
    const interviewer = await User.findOne({
      _id: updateData.interviewerId,
      role: "interviewer",
      isActive: true,
    });

    if (!interviewer) {
      throw createError("Active interviewer not found", 404);
    }
  }

  if (
    updateData.scheduledAt !== undefined ||
    updateData.duration !== undefined ||
    updateData.interviewerId !== undefined
  ) {
    await checkInterviewConflict({
      candidateId: interview.candidateId,
      interviewerId: nextInterviewerId,
      scheduledAt: nextScheduledAt,
      duration: nextDuration,
      excludeInterviewId: interview._id,
    });
  }

  Object.assign(interview, updateData);

  await interview.save();

  return interview;
};

// Candidate/interviewer confirms attendance.
const confirmInterview = async (interviewId, currentUser) => {
  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isCandidate =
    interview.candidateId.toString() ===
    currentUser._id.toString();

  const isInterviewer =
    interview.interviewerId.toString() ===
    currentUser._id.toString();

  if (!isCandidate && !isInterviewer) {
    throw createError(
      "You are not allowed to confirm this interview",
      403
    );
  }

  if (interview.status !== "scheduled") {
    throw createError(
      "Only scheduled interviews can be confirmed",
      400
    );
  }

  interview.status = "confirmed";

  await interview.save();

  return interview;
};

// Cancel an interview.
const cancelInterview = async (interviewId, currentUser) => {
  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isCreator =
    interview.createdBy.toString() ===
    currentUser._id.toString();

  if (!isAdmin && !isCreator) {
    throw createError(
      "Only the creator or admin can cancel this interview",
      403
    );
  }

  if (["completed", "cancelled"].includes(interview.status)) {
    throw createError(
      "This interview cannot be cancelled",
      400
    );
  }

  interview.status = "cancelled";

  await interview.save();

  return interview;
};

// Mark an interview as completed.
const completeInterview = async (interviewId, currentUser) => {
  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isAssignedInterviewer =
  currentUser.role === "interviewer" &&
  interview.interviewerId.toString() ===
    currentUser._id.toString();

if (!isAssignedInterviewer) {
  throw createError(
    "Only the assigned interviewer can complete this interview",
    403
  );
}

  if (interview.status === "cancelled") {
    throw createError(
      "A cancelled interview cannot be completed",
      400
    );
  }

  if (interview.status === "completed") {
    throw createError(
      "Interview is already completed",
      409
    );
  }

  interview.status = "completed";

  await interview.save();

  return interview;
};

// Candidate: Get the official message for their own interview
const getCandidateOfficialMessage = async (
  interviewId,
  currentUser
) => {
  const interview = await Interview.findById(interviewId)
    .select(
      "title scheduledAt status candidateId officialMessage officialMessageStatus"
    );

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isCandidate =
    interview.candidateId.toString() ===
    currentUser._id.toString();

  if (currentUser.role !== "candidate" || !isCandidate) {
    throw createError(
      "You are not authorized to view this message",
      403
    );
  }

  // Return only candidate-safe information.
  // return {
  //   interviewId: interview._id,
  //   title: interview.title,
  //   scheduledAt: interview.scheduledAt,
  //   status: interview.status,
  //   officialMessage: interview.officialMessage,
  // };

  if (
  ["draft", "sending"].includes(interview.officialMessageStatus)
) {
  return {
    interviewId: interview._id,
    title: interview.title,
    scheduledAt: interview.scheduledAt,
    status: interview.status,
    officialMessage: "",
  };
}
};

// Recruiter/Admin: Send or update the official message
const updateOfficialMessage = async (
  interviewId,
  officialMessage,
  currentUser
) => {
  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isInterviewCreator =
    interview.createdBy.toString() ===
    currentUser._id.toString();

  if (!isAdmin && (
    currentUser.role !== "recruiter" || !isInterviewCreator
  )) {
    throw createError(
      "You can only send messages for interviews you created",
      403
    );
  }

  interview.officialMessage = officialMessage;

  await interview.save();

  return {
    interviewId: interview._id,
    officialMessage: interview.officialMessage,
  };
};

// Recruiter/Admin: Save or update an interview communication draft.
const saveOfficialMessageDraft = async (
  interviewId,
  data,
  currentUser
) => {
  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isCreator =
    interview.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isCreator) {
    throw createError(
      "You are not authorized to manage this interview message",
      403
    );
  }

  if (interview.officialMessageStatus === "sent") {
    throw createError(
      "This interview communication has already been sent",
      409
    );
  }

  if (interview.officialMessageStatus === "sending") {
    throw createError(
      "This interview communication is currently being sent",
      409
    );
  }

  interview.officialMessageSubject = data.subject;
  interview.officialMessage = data.officialMessage;
  interview.officialMessageType = data.messageType;
  interview.officialMessageStatus = "draft";

  await interview.save();

  return {
    interviewId: interview._id,
    subject: interview.officialMessageSubject,
    officialMessage: interview.officialMessage,
    messageType: interview.officialMessageType,
    status: interview.officialMessageStatus,
  };
};

// Recruiter/Admin: Send the saved interview communication.

const sendOfficialMessage = async (interviewId, currentUser) => {
  const interview = await Interview.findById(interviewId)
    .populate("candidateId", "name email notificationPreferences")
    .populate("jobId", "title")
    .populate("interviewerId", "name email");

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  // 1. Check recruiter ownership or admin permission.
  const isAdmin = currentUser.role === "admin";

  const isCreator =
    interview.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isCreator) {
    throw createError(
      "You are not authorized to send this interview message",
      403
    );
  }

  // 2. Check whether a draft exists.
  if (interview.officialMessageStatus !== "draft") {
    throw createError(
      "No pending communication draft is available to send",
      400
    );
  }

  if (!interview.officialMessageSubject || !interview.officialMessage) {
    throw createError(
      "Message subject and content are required",
      400
    );
  }

  // 3. Get candidate details.
  const candidate = interview.candidateId;

  if (!candidate) {
    throw createError("Interview candidate not found", 404);
  }

  const notificationPreferences =
    candidate.notificationPreferences || {};

  const shouldSendEmail =
    notificationPreferences.email !== false;

  if (shouldSendEmail && !candidate.email) {
    throw createError(
      "Candidate email address is not available",
      400
    );
  }

  // 4. Atomically claim the draft.
  const claimedInterview = await Interview.findOneAndUpdate(
    {
      _id: interviewId,
      officialMessageStatus: "draft",
    },
    {
      $set: {
        officialMessageStatus: "sending",
      },
    },
    { new: true }
  );

  if (!claimedInterview) {
    throw createError(
      "This message is already being sent or has already been sent",
      409
    );
  }

  try {
    // 5. Prepare interview details.
    const jobTitle = interview.jobId?.title || "Not specified";

    const interviewerName =
      interview.interviewerId?.name || "Not yet assigned";

    const interviewDate = new Date(interview.scheduledAt);

    const formattedDate = interviewDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const formattedTime = interviewDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });

    const meetingLink = interview.meetingLink || "";

    // 6. Send email.
    if (shouldSendEmail) {
      const safeMessage = escapeHtml(interview.officialMessage)
        .replace(/\n/g, "<br>");

      const safeCandidateName = escapeHtml(
        candidate.name || "Candidate"
      );

      const safeJobTitle = escapeHtml(jobTitle);
      const safeInterviewerName = escapeHtml(interviewerName);

      const safeMeetingLink = meetingLink
        ? escapeHtml(meetingLink)
        : "";

      const meetingLinkHtml = meetingLink
        ? `<p><strong>Meeting Link:</strong>
             <a href="${safeMeetingLink}">Join Interview</a>
           </p>`
        : `<p><strong>Meeting Link:</strong> Not provided</p>`;

      const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.7;">
          <p>Hello ${safeCandidateName},</p>

          <p>${safeMessage}</p>

          <h3>Interview Details</h3>

          <table style="border-collapse: collapse; width: 100%;">
            <tr>
              <td><strong>Position</strong></td>
              <td>${safeJobTitle}</td>
            </tr>

            <tr>
              <td><strong>Date</strong></td>
              <td>${formattedDate}</td>
            </tr>

            <tr>
              <td><strong>Time</strong></td>
              <td>${formattedTime} (IST)</td>
            </tr>

            <tr>
              <td><strong>Duration</strong></td>
              <td>${interview.duration} minutes</td>
            </tr>

            <tr>
              <td><strong>Interview Type</strong></td>
              <td>${escapeHtml(interview.interviewType)}</td>
            </tr>

            <tr>
              <td><strong>Interviewer</strong></td>
              <td>${safeInterviewerName}</td>
            </tr>
          </table>

          ${meetingLinkHtml}

          <p>Regards,<br />
          TalentAI Recruitment Team</p>
        </div>
      `;

      const text = `
Hello ${candidate.name || "Candidate"},

${interview.officialMessage}

INTERVIEW DETAILS

Position: ${jobTitle}
Date: ${formattedDate}
Time: ${formattedTime} (IST)
Duration: ${interview.duration} minutes
Interview Type: ${interview.interviewType}
Interviewer: ${interviewerName}
Meeting Link: ${meetingLink || "Not provided"}

Regards,
TalentAI Recruitment Team
      `;

      await sendEmail({
        to: candidate.email,
        subject: interview.officialMessageSubject,
        html,
        text,
      });
    }

    // 7. Mark communication as sent.
    const sentAt = new Date();

    await Interview.findByIdAndUpdate(interviewId, {
      $set: {
        officialMessageStatus: "sent",
        officialMessageSentAt: sentAt,
        officialMessageSentBy: currentUser._id,
      },
    });

    // 8. Create in-app notification.
    let notificationCreated = false;

    try {
      const notification = await createNotification({
        recipientId: candidate._id,
        senderId: currentUser._id,
        type: "interview",
        title: interview.officialMessageSubject,
        message: interview.officialMessage,
        relatedId: interview._id,
        relatedModel: "Interview",
      });

      notificationCreated = Boolean(notification);
    } catch (notificationError) {
      console.error(
        "Interview email sent, but notification creation failed:",
        notificationError.message
      );
    }

    // 9. Return result.
    return {
      interviewId: interview._id,
      candidateId: candidate._id,
      subject: interview.officialMessageSubject,
      officialMessage: interview.officialMessage,
      status: "sent",
      sentAt,
      sentBy: currentUser._id,
      emailSent: shouldSendEmail,
      notificationCreated,
    };

  } catch (error) {
    await Interview.findOneAndUpdate(
      {
        _id: interviewId,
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


module.exports = {
  createInterview,
  getMyInterviews,
  getInterviewById,
  updateInterview,
  confirmInterview,
  cancelInterview,
  completeInterview,
  getCandidateOfficialMessage,
  updateOfficialMessage,
  saveOfficialMessageDraft,
  sendOfficialMessage,
};
