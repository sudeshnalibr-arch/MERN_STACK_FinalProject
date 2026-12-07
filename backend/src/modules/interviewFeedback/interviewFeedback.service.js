const { Interview, Job, InterviewFeedbackModel } = require("../../models");

// --------------------------------------------------
// Common error helper
// --------------------------------------------------
const throwError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
};
// --------------------------------------------------
// Find interview and check access
// --------------------------------------------------
const getInterview = async (interviewId) => {
  const interview = await Interview.findById(interviewId).lean();

  if (!interview) {
    throwError("Interview not found", 404);
  }

  return interview;
};

const isAdmin = (user) => user.role === "admin";

const isAssignedInterviewer = (interview, user) =>
  interview.interviewerId.toString() === user._id.toString();

const isCandidate = (interview, user) =>
  interview.candidateId.toString() === user._id.toString();

const isRecruiterOfInterview = async (interview, user) => {
  const job = await Job.findOne({
    _id: interview.jobId,
    createdBy: user._id,
  }).select("_id");

  return Boolean(job);
};

const canAccessInterview = async (interview, user) => {
  if (isAdmin(user)) return true;

  if (user.role === "interviewer" && isAssignedInterviewer(interview, user)) {
    return true;
  }

  if (user.role === "candidate" && isCandidate(interview, user)) {
    return true;
  }

  if (
    user.role === "recruiter" &&
    (await isRecruiterOfInterview(interview, user))
  ) {
    return true;
  }

  return false;
};
// --------------------------------------------------
// Calculate overall score
// --------------------------------------------------
const calculateOverallScore = (scores = {}) => {
  const values = [
    scores.technicalSkills,
    scores.communicationSkills,
    scores.problemSolving,
    scores.confidence,
  ].filter((value) => Number.isFinite(value));

  if (!values.length) return 0;

  const total = values.reduce((sum, value) => sum + value, 0);

  return Number((total / values.length).toFixed(1));
};
// --------------------------------------------------
// Create feedback draft
// --------------------------------------------------
const createFeedback = async (data, user) => {
  const interview = await getInterview(data.interviewId);

  if (!isAdmin(user) && !isAssignedInterviewer(interview, user)) {
    throwError("Only the assigned interviewer can create feedback", 403);
  }

  // if (user.role === "interviewer" && data.internalEvaluation?.recruiterNotes) {
  //   throwError("Interviewers cannot add recruiter-only notes", 403);
  // }

  if (interview.status !== "completed") {
    throwError(
      "Feedback can only be created after the interview is completed",
      400,
    );
  }

  const existingFeedback = await InterviewFeedbackModel.findOne({
    interviewId: interview._id,
  });

  if (existingFeedback) {
    throwError("Feedback already exists for this interview", 409);
  }

  const overallScore = calculateOverallScore(data.scores);

  const feedback = await InterviewFeedbackModel.create({
    ...data,
    interviewId: interview._id,

    // Automatically get candidate and reviewer from trusted backend data.
    candidateId: interview.candidateId,
    reviewerId: user._id,

    // Keep the assigned interviewer reference.
    interviewerId: interview.interviewerId,

    overallScore,
    status: "draft",
    candidateVisibility: "private",
  });

  return feedback;
};
// --------------------------------------------------
// Update draft feedback
// --------------------------------------------------
const updateFeedback = async (feedbackId, data, user) => {
  const feedback = await InterviewFeedbackModel.findById(feedbackId);

  if (!feedback) {
    throwError("Feedback not found", 404);
  }

  const interview = await getInterview(feedback.interviewId);

  const isInterviewer = isAssignedInterviewer(interview, user);

  const isRecruiter =
    user.role === "recruiter" &&
    (await isRecruiterOfInterview(interview, user));

  const admin = isAdmin(user);

  if (!isInterviewer && !isRecruiter && !admin) {
    throwError("You are not authorized to update this feedback", 403);
  }

  // Recruiters can update their private recruiter notes
  // even after the interviewer submits feedback.
  if (isRecruiter && !admin) {
    const allowedKeys = ["internalEvaluation"];

    const invalidKeys = Object.keys(data).filter(
      (key) => !allowedKeys.includes(key),
    );

    if (invalidKeys.length) {
      throwError("Recruiters can only update internal evaluation notes", 403);
    }

    const internalKeys = Object.keys(data.internalEvaluation || {});

    const invalidInternalKeys = internalKeys.filter(
      (key) => key !== "recruiterNotes",
    );

    if (invalidInternalKeys.length) {
      throwError("Recruiters can only update recruiter notes", 403);
    }
  }

  // Interviewers cannot edit submitted feedback.
  if (isInterviewer && !admin && feedback.status !== "draft") {
    throwError("Submitted feedback cannot be edited by the interviewer", 400);
  }

  // Recruiters can only add private notes.
  // They cannot change candidate-visible scores or suggestions.
  if (data.scores) {
    feedback.scores = {
      ...(feedback.scores?.toObject?.() || feedback.scores || {}),
      ...data.scores,
    };
  }

  if (data.internalEvaluation) {
    feedback.internalEvaluation = {
      ...(feedback.internalEvaluation?.toObject?.() ||
        feedback.internalEvaluation ||
        {}),
      ...data.internalEvaluation,
    };
  }

  if (data.strengths !== undefined) {
    feedback.strengths = data.strengths;
  }

  if (data.weaknesses !== undefined) {
    feedback.weaknesses = data.weaknesses;
  }

  if (data.improvementSuggestions !== undefined) {
    feedback.improvementSuggestions = data.improvementSuggestions;
  }

  // Recalculate only when scores are changed.
  if (data.scores) {
    feedback.overallScore = calculateOverallScore(
      feedback.scores?.toObject?.() || feedback.scores || {},
    );
  }

  await feedback.save();

  return feedback;
};
// --------------------------------------------------
// Submit feedback
// --------------------------------------------------
const submitFeedback = async (feedbackId, user) => {
  const feedback = await InterviewFeedbackModel.findById(feedbackId);

  if (!feedback) {
    throwError("Feedback not found", 404);
  }

  const interview = await getInterview(feedback.interviewId);

  if (!isAdmin(user) && !isAssignedInterviewer(interview, user)) {
    throwError("You are not authorized to submit this feedback", 403);
  }

  if (feedback.status !== "draft") {
    throwError("Feedback has already been submitted", 400);
  }

  feedback.status = "submitted";
  feedback.submittedAt = new Date();

  // Submission does not automatically release feedback.
  feedback.candidateVisibility = "private";

  await feedback.save();

  return feedback;
};
// --------------------------------------------------
// Release candidate-visible feedback
// --------------------------------------------------
const releaseFeedback = async (feedbackId, user) => {
  const feedback = await InterviewFeedbackModel.findById(feedbackId);

  if (!feedback) {
    throwError("Feedback not found", 404);
  }

  const interview = await getInterview(feedback.interviewId);

  if (user.role !== "admin") {
    if (
      user.role !== "recruiter" ||
      !(await isRecruiterOfInterview(interview, user))
    ) {
      throwError(
        "Only the recruiter responsible for this job or an admin can release feedback",
        403,
      );
    }
  }

  if (feedback.status !== "submitted") {
    throwError("Only submitted feedback can be released", 400);
  }

  feedback.candidateVisibility = "released";
  feedback.releasedAt = new Date();

  await feedback.save();

  return feedback;
};
// --------------------------------------------------
// Candidate-visible feedback
// --------------------------------------------------
const getCandidateFeedback = async (user) => {
  const interviews = await Interview.find({
    candidateId: user._id,
  })
    .select("_id")
    .lean();

  const interviewIds = interviews.map((item) => item._id);

  return InterviewFeedbackModel.find({
    interviewId: { $in: interviewIds },
    status: "submitted",
    candidateVisibility: "released",
  })
    .select(
      "interviewId scores strengths weaknesses improvementSuggestions overallScore releasedAt",
    )
    .populate("interviewId", "title interviewType scheduledAt")
    .sort({ releasedAt: -1 })
    .lean();
};
// --------------------------------------------------
// Get feedback by interview
// --------------------------------------------------
const getFeedbackByInterview = async (interviewId, user) => {
  const interview = await getInterview(interviewId);

  if (!(await canAccessInterview(interview, user))) {
    throwError("You are not authorized to view this feedback", 403);
  }

  const feedback = await InterviewFeedbackModel.findOne({
    interviewId,
  }).lean();

  if (!feedback) {
    throwError("Feedback not found", 404);
  }

  // Candidates receive only released public fields.
  if (user.role === "candidate") {
    if (
      feedback.status !== "submitted" ||
      feedback.candidateVisibility !== "released"
    ) {
      throwError("Feedback is not available yet", 404);
    }

    return {
      _id: feedback._id,
      interviewId: feedback.interviewId,
      scores: feedback.scores,
      strengths: feedback.strengths,
      weaknesses: feedback.weaknesses,
      improvementSuggestions: feedback.improvementSuggestions,
      overallScore: feedback.overallScore,
      releasedAt: feedback.releasedAt,
    };
  }

  return feedback;
};

const getMyFeedback = async (user) => {
  if (user.role !== "interviewer" && user.role !== "admin") {
    throwError("Only interviewers can access this list", 403);
  }

  const filter =
    user.role === "admin" ? {} : { reviewerId: user._id };

  return InterviewFeedbackModel.find(filter)
    .populate("interviewId", "title scheduledAt status candidateId jobId")
    .populate("candidateId", "name email")
    .populate("interviewerId", "name email")
    .populate("reviewerId", "name email")
    .sort({ createdAt: -1 })
    .lean();
};
// --------------------------------------------------
// Get feedback for recruiter's jobs
// --------------------------------------------------
const getRecruiterFeedback = async (jobId, user) => {
  // 1. Find the job
  const job = await Job.findById(jobId).select("createdBy");

  if (!job) {
    throwError("Job not found", 404);
  }

  // 2. Verify recruiter ownership
  if (
    user.role !== "admin" &&
    job.createdBy.toString() !== user._id.toString()
  ) {
    throwError("You cannot access feedback for this job", 403);
  }

  // 3. Find all interviews associated with this job
  const interviews = await Interview.find({ jobId })
    .select("_id")
    .lean();

  const interviewIds = interviews.map((item) => item._id);

  // 4. Find feedback and populate related information
  return InterviewFeedbackModel.find({
    interviewId: { $in: interviewIds },
  })
    .populate({
      path: "interviewId",
      select: "title scheduledAt status candidateId",
      populate: {
        path: "candidateId",
        select: "name email",
      },
    })
    .populate("interviewerId", "name email")
    .sort({ createdAt: -1 })
    .lean();
};
module.exports = {
  createFeedback,
  updateFeedback,
  submitFeedback,
  releaseFeedback,
  getCandidateFeedback,
  getFeedbackByInterview,
  getMyFeedback,
  getRecruiterFeedback,
};
