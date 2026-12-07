
const mongoose = require("mongoose");

const {
  MockInterview,
  InterviewQuestion,
  InterviewResponse,
} = require("../../models");

const {
  generateInterviewQuestions,
} = require("../ai-interviews/questionGenerator.service");


// Reusable error handler.
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Reusable ownership check.
// A candidate can access only their own mock interview sessions.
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

// Create a new mock interview.
const createMockInterview = async (userId, interviewData) => {
  let session;

  try {
    // 1. Create the mock interview session.
    session = await MockInterview.create({
      userId,
      role: interviewData.role,
      experienceLevel: interviewData.experienceLevel,
      difficulty: interviewData.difficulty || "medium",
      questionType: interviewData.questionType || "mixed",
      totalQuestions: interviewData.totalQuestions,
      status: "scheduled",
    });

    // 2. Generate questions using AI.
    const generatedQuestions = await generateInterviewQuestions({
      role: session.role,
      experienceLevel: session.experienceLevel,
      difficulty: session.difficulty,
      questionType: session.questionType,
      totalQuestions: session.totalQuestions,
      skills: [],
    });

    // 3. Verify that AI returned the requested number of questions.
    if (
      !Array.isArray(generatedQuestions) ||
      generatedQuestions.length !== session.totalQuestions
    ) {
      throw new Error("AI did not generate the requested number of questions");
    }

    // 4. Save questions in the existing InterviewQuestion collection.
    const questionsToSave = generatedQuestions.map((item, index) => ({
      mockInterviewId: session._id,
      question: item.question,
      type: item.type,
      difficulty: item.difficulty,
      expectedAnswer: item.expectedAnswer,
      order: item.order || index + 1,
      hints: item.hints || [],
      isAIGenerated: true,
    }));

    await InterviewQuestion.insertMany(questionsToSave);

    return session;
  } catch (error) {
    // If generation or saving fails, do not leave an incomplete session.
    if (session) {
      await Promise.all([
        InterviewQuestion.deleteMany({ mockInterviewId: session._id }),
        MockInterview.deleteOne({ _id: session._id }),
      ]);
    }

    throw error;
  }
};

// Get all mock interviews belonging to the logged-in user.
const getMyMockInterviews = async (userId, filters = {}) => {
  const {
    page = 1,
    limit = 10,
    status,
    difficulty,
    questionType,
    experienceLevel,
  } = filters;

  const currentPage = Number(page);
  const pageSize = Number(limit);
  const skip = (currentPage - 1) * pageSize;

  const query = { userId };

  if (status) query.status = status;
  if (difficulty) query.difficulty = difficulty;
  if (questionType) query.questionType = questionType;
  if (experienceLevel) query.experienceLevel = experienceLevel;

  const [sessions, totalSessions] = await Promise.all([
    MockInterview.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),

    MockInterview.countDocuments(query),
  ]);

  return {
    sessions,
    pagination: {
      totalSessions,
      currentPage,
      totalPages: Math.ceil(totalSessions / pageSize),
      pageSize,
    },
  };
};

// Get one mock interview session.
const getMockInterviewById = async (sessionId, userId) => {
  return findUserSession(sessionId, userId);
};

// Start a scheduled interview.
const startMockInterview = async (sessionId, userId) => {
  const session = await findUserSession(sessionId, userId);

  if (session.status !== "scheduled") {
    throw createError(
      "Only scheduled interviews can be started.",
      400
    );
  }

  session.status = "in-progress";
  session.startedAt = new Date();

  await session.save();

  return session;
};

// Complete an interview.
// Complete an interview.
const completeMockInterview = async (sessionId, userId) => {
  const session = await findUserSession(sessionId, userId);

  if (session.status !== "in-progress") {
    throw createError(
      "Only an in-progress interview can be completed.",
      400
    );
  }

  const questions = await InterviewQuestion.find({
    mockInterviewId: session._id,
  }).select("_id");

  const responses = await InterviewResponse.find({
    mockInterviewId: session._id,
    userId,
  }).select("questionId score");

  if (questions.length === 0) {
    throw createError("No questions found for this interview.", 400);
  }

  // Verify that every question has a submitted response.
  const answeredQuestionIds = new Set(
    responses.map((response) => response.questionId.toString())
  );

  const allQuestionsAnswered = questions.every((question) =>
    answeredQuestionIds.has(question._id.toString())
  );

  if (!allQuestionsAnswered) {
    throw createError(
      "Please answer all questions before completing the interview.",
      400
    );
  }

  // Verify that all answers have valid AI scores.
  const hasInvalidScore = responses.some(
    (response) =>
      typeof response.score !== "number" ||
      !Number.isFinite(response.score) ||
      response.score < 0 ||
      response.score > 100
  );

  if (hasInvalidScore) {
    throw createError(
      "Some answers have not been evaluated successfully.",
      400
    );
  }

  // Calculate average score.
  const totalScore = responses.reduce(
    (sum, response) => sum + response.score,
    0
  );

  const overallScore = Math.round(totalScore / responses.length);

  // Generate overall feedback based on the score.
  let overallFeedback;

  if (overallScore >= 85) {
    overallFeedback =
      "Excellent performance. You demonstrated strong understanding and communication.";
  } else if (overallScore >= 70) {
    overallFeedback =
      "Good performance. You have a solid understanding, with some areas to improve.";
  } else if (overallScore >= 50) {
    overallFeedback =
      "Average performance. Review the suggested answers and work on the areas identified.";
  } else {
    overallFeedback =
      "You need more practice. Review the feedback and strengthen your understanding of the topics.";
  }

  const completedAt = new Date();

  const duration = session.startedAt
    ? Math.max(
        0,
        Math.round(
          (completedAt - new Date(session.startedAt)) / 60000
        )
      )
    : 0;

  session.status = "completed";
  session.completedAt = completedAt;
  session.duration = duration;
  session.overallScore = overallScore;
  session.overallFeedback = overallFeedback;

  await session.save();

  return session;
};

// Cancel a scheduled or in-progress interview.
const cancelMockInterview = async (sessionId, userId) => {
  const session = await findUserSession(sessionId, userId);

  if (!["scheduled", "in-progress"].includes(session.status)) {
    throw createError(
      "This interview cannot be cancelled.",
      400
    );
  }

  session.status = "cancelled";

  await session.save();

  return session;
};


// Delete a session only if it has not started or has been cancelled.
const deleteMockInterview = async (sessionId, userId) => {
  const session = await findUserSession(sessionId, userId);

  if (!["scheduled", "cancelled"].includes(session.status)) {
    throw createError(
      "Only scheduled or cancelled sessions can be deleted.",
      400
    );
  }

  // Delete associated questions and responses.
  await Promise.all([
    InterviewQuestion.deleteMany({
      mockInterviewId: session._id,
    }),
    InterviewResponse.deleteMany({
      mockInterviewId: session._id,
      userId,
    }),
  ]);

  await session.deleteOne();

  return {
    message: "Mock interview session deleted successfully.",
  };
};


const getMockInterviewQuestions = async (sessionId, userId) => {
  const session = await findUserSession(sessionId, userId);

  const questions = await InterviewQuestion.find({
    mockInterviewId: session._id,
  })
    .select("_id question type difficulty order hints")
    .sort({ order: 1 })
    .lean();

  return questions;
};

module.exports = {
  createMockInterview,
  getMyMockInterviews,
  getMockInterviewById,
  getMockInterviewQuestions,
  startMockInterview,
  completeMockInterview,
  cancelMockInterview,
  deleteMockInterview,
  
};
