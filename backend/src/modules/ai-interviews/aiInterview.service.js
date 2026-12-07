
const {
  MockInterview,
  InterviewQuestion,
  InterviewResponse,
} = require("../../models");

const {
  generateInterviewQuestions,
} = require("./questionGenerator.service");

const {
  evaluateAnswer,
} = require("./answerEvaluator.service");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Remove expected answers before returning questions to candidates.
const formatQuestionForCandidate = (question) => ({
  _id: question._id,
  question: question.question,
  type: question.type,
  difficulty: question.difficulty,
  order: question.order,
});

// Start a new AI interview.
const startInterview = async (userId, interviewData) => {
  const {
    role,
    experienceLevel,
    difficulty,
    totalQuestions,
    questionType,
    skills,
  } = interviewData;

  // Generate questions before creating the interview record.
  const generatedQuestions = await generateInterviewQuestions({
    role,
    experienceLevel,
    difficulty,
    totalQuestions,
    questionType,
    skills,
  });

  // Create the interview session.
  const interview = await MockInterview.create({
    userId,
    role,
    experienceLevel,
    difficulty,
    questionType,
    totalQuestions,
    status: "in-progress",
    startedAt: new Date(),
  });

  try {
    // Save generated questions.
    const questions = await InterviewQuestion.insertMany(
      generatedQuestions.map((question) => ({
        ...question,
        mockInterviewId: interview._id,
      }))
    );

    return {
      interview: {
        _id: interview._id,
        role: interview.role,
        experienceLevel: interview.experienceLevel,
        difficulty: interview.difficulty,
        status: interview.status,
        totalQuestions: interview.totalQuestions,
        startedAt: interview.startedAt,
      },

      questions: questions.map(formatQuestionForCandidate),
    };
  } catch (error) {
    // Remove the incomplete interview if question saving fails.
    await MockInterview.findByIdAndDelete(interview._id);
    throw error;
  }
};

// Get questions belonging to the candidate's interview.
const getInterviewQuestions = async (interviewId, userId) => {
  const interview = await MockInterview.findOne({
    _id: interviewId,
    userId,
  });

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  const questions = await InterviewQuestion.find({
    mockInterviewId: interviewId,
  }).sort({ order: 1 });

  const responses = await InterviewResponse.find({
    mockInterviewId: interviewId,
    userId,
  }).select("questionId score");

  const answeredQuestionIds = new Set(
    responses.map((response) => response.questionId.toString())
  );

  return {
    interview: {
      _id: interview._id,
      role: interview.role,
      difficulty: interview.difficulty,
      status: interview.status,
      totalQuestions: interview.totalQuestions,
    },

    questions: questions.map((question) => ({
      ...formatQuestionForCandidate(question),
      isAnswered: answeredQuestionIds.has(
        question._id.toString()
      ),
    })),
  };
};

// Submit and evaluate one answer.
const submitAnswer = async (
  interviewId,
  userId,
  answerData
) => {
  const { questionId, answer } = answerData;

  const interview = await MockInterview.findOne({
    _id: interviewId,
    userId,
  });

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  if (interview.status !== "in-progress") {
    throw createError(
      "This interview is not accepting answers",
      400
    );
  }

  const question = await InterviewQuestion.findOne({
    _id: questionId,
    mockInterviewId: interviewId,
  });

  if (!question) {
    throw createError(
      "Question does not belong to this interview",
      404
    );
  }

  // Prevent submitting the same question more than once.
  const existingResponse = await InterviewResponse.findOne({
    mockInterviewId: interviewId,
    questionId,
    userId,
  });

  if (existingResponse) {
    throw createError(
      "You have already submitted an answer for this question",
      409
    );
  }

  // Evaluate the answer using AI.
  const evaluation = await evaluateAnswer({
    question: question.question,
    expectedAnswer: question.expectedAnswer,
    candidateAnswer: answer,
    difficulty: question.difficulty,
  });

  // Store the answer and evaluation.
  const response = await InterviewResponse.create({
    mockInterviewId: interviewId,
    questionId,
    userId,
    answer,
    score: evaluation.score,
    feedback: {
      correctness: evaluation.correctness,
      technicalAccuracy: evaluation.technicalAccuracy,
      clarity: evaluation.clarity,
      completeness: evaluation.completeness,
      suggestedAnswer: evaluation.suggestedAnswer,
    },
    strengths: evaluation.strengths,
    improvements: evaluation.improvements,
  });

  return {
    response: {
      _id: response._id,
      questionId: response.questionId,
      answer: response.answer,
      score: response.score,
      feedback: response.feedback,
      strengths: response.strengths,
      improvements: response.improvements,
    },
  };
};

// Complete the interview and calculate the overall score.
const completeInterview = async (interviewId, userId) => {
  const interview = await MockInterview.findOne({
    _id: interviewId,
    userId,
  });

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  if (interview.status === "completed") {
    throw createError("Interview is already completed", 400);
  }

  if (interview.status !== "in-progress") {
    throw createError("Interview cannot be completed", 400);
  }

  const questions = await InterviewQuestion.find({
    mockInterviewId: interviewId,
  });

  const responses = await InterviewResponse.find({
    mockInterviewId: interviewId,
    userId,
  });

  if (responses.length !== questions.length) {
    throw createError(
      `Please answer all questions before completing the interview. Answered ${responses.length} of ${questions.length}.`,
      400
    );
  }

  if (questions.length === 0) {
    throw createError("This interview has no questions", 400);
  }

  const totalScore = responses.reduce(
    (sum, response) => sum + response.score,
    0
  );

  const overallScore = Math.round(
    totalScore / responses.length
  );

  let overallFeedback;

  if (overallScore >= 80) {
    overallFeedback =
      "Excellent performance. You demonstrated strong understanding of the topics.";
  } else if (overallScore >= 60) {
    overallFeedback =
      "Good performance. Revise the areas where you lost marks and practise more.";
  } else if (overallScore >= 40) {
    overallFeedback =
      "You have a basic understanding, but need more practice and concept revision.";
  } else {
    overallFeedback =
      "You should strengthen your fundamentals and practise answering interview questions.";
  }

  interview.status = "completed";
  interview.overallScore = overallScore;
  interview.overallFeedback = overallFeedback;
  interview.completedAt = new Date();

  await interview.save();

  return {
    interviewId: interview._id,
    role: interview.role,
    totalQuestions: questions.length,
    answeredQuestions: responses.length,
    overallScore,
    overallFeedback,
    completedAt: interview.completedAt,
  };
};

// Get candidate's interview history.
const getMyInterviews = async (userId, filters) => {
  const {
    page = 1,
    limit = 10,
    status,
  } = filters;

  const query = { userId };

  if (status) {
    query.status = status;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [interviews, totalInterviews] = await Promise.all([
    MockInterview.find(query)
      .select("-__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    MockInterview.countDocuments(query),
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

// Get completed interview results.
const getInterviewResult = async (interviewId, userId) => {
  const interview = await MockInterview.findOne({
    _id: interviewId,
    userId,
    status: "completed",
  });

  if (!interview) {
    throw createError(
      "Completed interview result not found",
      404
    );
  }

  const responses = await InterviewResponse.find({
    mockInterviewId: interviewId,
    userId,
  })
    .populate("questionId", "question type difficulty order")
    .sort({ createdAt: 1 });

  return {
    interview,
    responses,
  };
};

// Cancel an in-progress interview.
const cancelInterview = async (interviewId, userId) => {
  const interview = await MockInterview.findOne({
    _id: interviewId,
    userId,
  });

  if (!interview) {
    throw createError("Interview not found", 404);
  }

  if (interview.status !== "in-progress") {
    throw createError(
      "Only an in-progress interview can be cancelled",
      400
    );
  }

  interview.status = "cancelled";
  interview.completedAt = new Date();

  await interview.save();

  return interview;
};

module.exports = {
  startInterview,
  getInterviewQuestions,
  submitAnswer,
  completeInterview,
  getMyInterviews,
  getInterviewResult,
  cancelInterview,
};
