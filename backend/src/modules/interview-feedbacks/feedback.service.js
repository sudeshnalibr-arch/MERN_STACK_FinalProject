
const mongoose = require("mongoose");

const {
  Interview,
  InterviewFeedback,
} = require("../../models");

// --------------------------------------------------
// Custom error helper
// --------------------------------------------------

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// --------------------------------------------------
// Populate feedback with limited interview details
// --------------------------------------------------

const populateFeedback = (query) => {
  return query
    .populate("candidateId", "name firstName lastName email")
    .populate("reviewerId", "name firstName lastName email")
    .populate({
      path: "interviewId",
      select:
        "title scheduledAt status interviewerId createdBy candidateId jobId",
    });
};

// --------------------------------------------------
// Check whether user can view feedback
// --------------------------------------------------

const checkFeedbackAccess = (interview, currentUser) => {
  if (!interview || !currentUser) {
    throw createError("Access denied", 403);
  }

  const userId = currentUser._id.toString();

  // Admin can view all feedback.
  if (currentUser.role === "admin") {
    return;
  }

  // Interviewer can view feedback only for assigned interviews.
  if (
    currentUser.role === "interviewer" &&
    interview.interviewerId?.toString() === userId
  ) {
    return;
  }

  // Recruiter can view feedback only for interviews they created.
  if (
    currentUser.role === "recruiter" &&
    interview.createdBy?.toString() === userId
  ) {
    return;
  }

  throw createError(
    "You are not authorized to access this feedback",
    403
  );
};

// --------------------------------------------------
// POST: Create feedback
// --------------------------------------------------

const createFeedback = async (
  interviewId,
  feedbackData,
  currentUser
) => {
  if (!mongoose.Types.ObjectId.isValid(interviewId)) {
    throw createError("Invalid interview ID", 400);
  }

  // Only an interviewer can submit feedback.
  if (currentUser.role !== "interviewer") {
    throw createError(
      "Only interviewers can submit feedback",
      403
    );
  }

  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const userId = currentUser._id.toString();

  const isAssignedInterviewer =
    interview.interviewerId?.toString() === userId;

  if (!isAssignedInterviewer) {
    throw createError(
      "Only the assigned interviewer can submit feedback",
      403
    );
  }

  // Feedback can only be submitted after interview completion.
  if (interview.status !== "completed") {
    throw createError(
      "Feedback can only be submitted for completed interviews",
      400
    );
  }

  // Prevent duplicate feedback.
  const existingFeedback = await InterviewFeedback.findOne({
    interviewId: interview._id,
  });

  if (existingFeedback) {
    throw createError(
      "Feedback has already been submitted for this interview",
      409
    );
  }

  const feedback = await InterviewFeedback.create({
    interviewId: interview._id,
    candidateId: interview.candidateId,

    // The assigned interviewer is always the reviewer.
    reviewerId: currentUser._id,

    technicalScore: feedbackData.technicalScore,
    communicationScore: feedbackData.communicationScore,
    problemSolvingScore: feedbackData.problemSolvingScore,
    overallScore: feedbackData.overallScore,

    strengths: feedbackData.strengths,
    weaknesses: feedbackData.weaknesses || [],
    comments: feedbackData.comments || "",
    recommendation: feedbackData.recommendation || "hold",
  });

  return populateFeedback(
    InterviewFeedback.findById(feedback._id)
  );
};

// --------------------------------------------------
// GET: Feedback by interview ID
// --------------------------------------------------

const getFeedbackByInterview = async (
  interviewId,
  currentUser
) => {
  if (!mongoose.Types.ObjectId.isValid(interviewId)) {
    throw createError("Invalid interview ID", 400);
  }

  const interview = await Interview.findById(interviewId);

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  // Admin, interview owner, or assigned interviewer only.
  checkFeedbackAccess(interview, currentUser);

  const feedback = await populateFeedback(
    InterviewFeedback.findOne({
      interviewId: interview._id,
    })
  );

  if (!feedback) {
    throw createError(
      "Feedback not found for this interview",
      404
    );
  }

  return feedback;
};

// --------------------------------------------------
// GET: Feedback by feedback ID
// --------------------------------------------------

const getFeedbackById = async (
  feedbackId,
  currentUser
) => {
  if (!mongoose.Types.ObjectId.isValid(feedbackId)) {
    throw createError("Invalid feedback ID", 400);
  }

  const feedback = await populateFeedback(
    InterviewFeedback.findById(feedbackId)
  );

  if (!feedback) {
    throw createError("Feedback not found", 404);
  }

  // Check access using the associated interview.
  checkFeedbackAccess(feedback.interviewId, currentUser);

  return feedback;
};

// --------------------------------------------------
// PATCH: Update feedback
// --------------------------------------------------

const updateFeedback = async (
  feedbackId,
  updateData,
  currentUser
) => {
  if (!mongoose.Types.ObjectId.isValid(feedbackId)) {
    throw createError("Invalid feedback ID", 400);
  }

  // Only an interviewer can update feedback.
  if (currentUser.role !== "interviewer") {
    throw createError(
      "Only the original interviewer can update feedback",
      403
    );
  }

  const feedback = await InterviewFeedback.findById(feedbackId);

  if (!feedback) {
    throw createError("Feedback not found", 404);
  }

  const userId = currentUser._id.toString();

  const isOriginalReviewer =
    feedback.reviewerId?.toString() === userId;

  if (!isOriginalReviewer) {
    throw createError(
      "You can only update feedback submitted by you",
      403
    );
  }

  const allowedFields = [
    "technicalScore",
    "communicationScore",
    "problemSolvingScore",
    "overallScore",
    "strengths",
    "weaknesses",
    "comments",
    "recommendation",
  ];

  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      feedback[field] = updateData[field];
    }
  });

  await feedback.save();

  return populateFeedback(
    InterviewFeedback.findById(feedback._id)
  );
};

// --------------------------------------------------
// Export service functions
// --------------------------------------------------

module.exports = {
  createFeedback,
  getFeedbackByInterview,
  getFeedbackById,
  updateFeedback,
};
