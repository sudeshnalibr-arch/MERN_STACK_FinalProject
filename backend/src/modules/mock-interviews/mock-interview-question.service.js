const mongoose = require("mongoose");

const {
  MockInterview,
  InterviewQuestion,
} = require("../../models");

// Reusable error handler.
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Find a session belonging to the logged-in candidate.
const findUserSession = async (sessionId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw createError("Invalid interview session ID.", 400);
  }

  const session = await MockInterview.findOne({
    _id: sessionId,
    userId,
  });

  if (!session) {
    throw createError("Mock interview session not found.", 404);
  }

  return session;
};

// Create questions for a mock interview session.
const createQuestions = async (sessionId, userId, questionsData) => {
  const session = await findUserSession(sessionId, userId);

  if (session.status !== "scheduled") {
    throw createError(
      "Questions can only be added to a scheduled interview.",
      400
    );
  }

  const existingCount = await InterviewQuestion.countDocuments({
    mockInterviewId: sessionId,
  });

  if (existingCount + questionsData.length > session.totalQuestions) {
    throw createError(
      `You can add only ${session.totalQuestions - existingCount} more question(s).`,
      400
    );
  }

  // Generate default order numbers when not supplied.
  const questionsWithOrder = questionsData.map((item, index) => ({
    ...item,
    mockInterviewId: session._id,
    createdBy: userId,
    order: item.order || existingCount + index + 1,
  }));

  // Prevent duplicate order values in this request.
  const orderValues = questionsWithOrder.map((item) => item.order);

  if (new Set(orderValues).size !== orderValues.length) {
    throw createError(
      "Question order values must be unique.",
      400
    );
  }

  // Prevent conflicts with existing questions.
  const conflictingQuestion = await InterviewQuestion.findOne({
    mockInterviewId: sessionId,
    order: { $in: orderValues },
  });

  if (conflictingQuestion) {
    throw createError(
      "One or more question order values already exist.",
      409
    );
  }

  const createdQuestions = await InterviewQuestion.insertMany(
    questionsWithOrder
  );

  // Do not return expectedAnswer to the candidate.
  return createdQuestions.map((item) => {
    const question = item.toObject();
    delete question.expectedAnswer;
    delete question.createdBy;
    return question;
  });
};

// Fetch questions for a mock interview session.
const getSessionQuestions = async (sessionId, userId) => {
  await findUserSession(sessionId, userId);

  const questions = await InterviewQuestion.find({
    mockInterviewId: sessionId,
  })
    .select("-expectedAnswer -createdBy")
    .sort({ order: 1 })
    .lean();

  return questions;
};

module.exports = {
  createQuestions,
  getSessionQuestions,
};