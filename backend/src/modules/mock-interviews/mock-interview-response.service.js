
const mongoose = require("mongoose");

const {
  MockInterview,
  InterviewQuestion,
  InterviewResponse,
} = require("../../models");

const {
  evaluateAnswer,
} = require("../ai-interviews/answerEvaluator.service");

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

// Submit or update an answer.
const submitResponse = async (sessionId, userId, responseData) => {
  const session = await findUserSession(sessionId, userId);

  if (session.status !== "in-progress") {
    throw createError(
      "You can only submit answers during an active interview.",
      400
    );
  }

  if (!mongoose.Types.ObjectId.isValid(responseData.questionId)) {
    throw createError("Invalid question ID.", 400);
  }

  if (
    typeof responseData.answer !== "string" ||
    !responseData.answer.trim()
  ) {
    throw createError("Please provide an answer.", 400);
  }

  const question = await InterviewQuestion.findOne({
    _id: responseData.questionId,
    mockInterviewId: session._id,
  });

  if (!question) {
    throw createError("Question not found in this interview.", 404);
  }

  const evaluation = await evaluateAnswer({
    question: question.question,
    expectedAnswer: question.expectedAnswer,
    candidateAnswer: responseData.answer.trim(),
    difficulty: question.difficulty,
  });

  const savedResponse = await InterviewResponse.findOneAndUpdate(
    {
      mockInterviewId: session._id,
      questionId: question._id,
      userId,
    },
    {
      $set: {
        answer: responseData.answer.trim(),
        answeredAt: new Date(),
        score: evaluation.score,
        feedback: {
          correctness: evaluation.correctness,
          technicalAccuracy: evaluation.technicalAccuracy,
          clarity: evaluation.clarity,
          completeness: evaluation.completeness,
          suggestedAnswer: evaluation.suggestedAnswer,
        },
        strengths: evaluation.strengths || [],
        improvements: evaluation.improvements || [],
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return savedResponse;
};

// Get all saved responses belonging to the candidate.
const getSessionResponses = async (sessionId, userId) => {
  const session = await findUserSession(sessionId, userId);

  return InterviewResponse.find({
    mockInterviewId: session._id,
    userId,
  })
    .sort({ answeredAt: 1 })
    .lean();
};

module.exports = {
  submitResponse,
  getSessionResponses,
};
