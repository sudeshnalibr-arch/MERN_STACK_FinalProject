
const {
  Assessment,
  AssessmentQuestion,
  AssessmentAttempt,
} = require("../../models");

const {
  calculateAssessmentScore,
} = require("./assessmentScoring.service");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Randomize an array without modifying the original array.
const shuffleArray = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// Return safe question data without answers.
const sanitizeQuestion = (question) => ({
  _id: question._id,
  question: question.question,
  questionType: question.questionType,
  options: question.options,
  marks: question.marks,
  difficulty: question.difficulty,
  order: question.order,
});

// Start an assessment.
const startAssessment = async (assessmentId, userId) => {
  const assessment = await Assessment.findOne({
    _id: assessmentId,
    isPublished: true,
  });

  if (!assessment) {
    throw createError("Assessment not found", 404);
  }

  const now = new Date();

  if (assessment.startDate && now < assessment.startDate) {
    throw createError("Assessment has not started yet", 400);
  }

  if (assessment.endDate && now > assessment.endDate) {
    throw createError("Assessment deadline has passed", 400);
  }

  // Check for an existing unfinished attempt.
  const existingAttempt = await AssessmentAttempt.findOne({
    assessmentId,
    userId,
    status: "in-progress",
  });

  if (existingAttempt) {
    const deadline = new Date(
      existingAttempt.startedAt.getTime() +
      assessment.duration * 60 * 1000
    );

    if (now < deadline) {
      const questions = await AssessmentQuestion.find({
        assessmentId,
        _id: { $in: existingAttempt.answers.map(
          (answer) => answer.questionId
        ) },
      }).select("-correctAnswers -explanation");

      return {
        attempt: existingAttempt,
        assessment,
        questions: questions.map(sanitizeQuestion),
        resumed: true,
      };
    }

    // The previous attempt expired.
    existingAttempt.status = "abandoned";
    existingAttempt.submittedAt = now;
    existingAttempt.timeTaken = assessment.duration * 60;

    await existingAttempt.save();
  }

  const allQuestions = await AssessmentQuestion.find({
    assessmentId,
  });

  if (!allQuestions.length) {
    throw createError(
      "This assessment does not contain any questions",
      400
    );
  }

  const selectedQuestions = shuffleArray(allQuestions);

  const attempt = await AssessmentAttempt.create({
    assessmentId,
    userId,
    answers: selectedQuestions.map((question) => ({
      questionId: question._id,
      selectedAnswers: [],
      writtenAnswer: "",
      isCorrect: null,
      marksObtained: 0,
    })),
    totalMarks: selectedQuestions.reduce(
      (total, question) => total + question.marks,
      0
    ),
    obtainedMarks: 0,
    percentage: 0,
    status: "in-progress",
    startedAt: now,
  });

  return {
    attempt,
    assessment,
    questions: selectedQuestions.map(sanitizeQuestion),
    resumed: false,
  };
};

// Submit an assessment.
const submitAssessment = async (
  attemptId,
  userId,
  submittedAnswers
) => {
  const attempt = await AssessmentAttempt.findOne({
    _id: attemptId,
    userId,
  });

  if (!attempt) {
    throw createError("Assessment attempt not found", 404);
  }

  if (attempt.status !== "in-progress") {
    throw createError(
      "This assessment has already been submitted",
      409
    );
  }

  const assessment = await Assessment.findById(
    attempt.assessmentId
  );

  if (!assessment) {
    throw createError("Assessment not found", 404);
  }

  const now = new Date();

  const deadline = new Date(
    attempt.startedAt.getTime() +
    assessment.duration * 60 * 1000
  );

  // Do not accept answers after the time limit.
  if (now > deadline) {
    throw createError(
      "Assessment time has expired. Submit again with the answers you have saved before the deadline, or contact the administrator.",
      400
    );
  }

  const allowedQuestionIds = new Set(
    attempt.answers.map((answer) =>
      answer.questionId.toString()
    )
  );

  // Ensure the candidate cannot submit answers for unrelated questions.
  for (const answer of submittedAnswers) {
    if (!allowedQuestionIds.has(answer.questionId)) {
      throw createError(
        "Invalid question submitted",
        400
      );
    }
  }

  const questions = await AssessmentQuestion.find({
    assessmentId: attempt.assessmentId,
    _id: { $in: attempt.answers.map(
      (answer) => answer.questionId
    ) },
  });

  const questionMap = new Map(
    questions.map((question) => [
      question._id.toString(),
      question,
    ])
  );

  // Normalize answers against the actual question options.
  const normalizedAnswers = submittedAnswers.map((answer) => {
    const question = questionMap.get(answer.questionId);

    if (!question) {
      throw createError("Question not found", 404);
    }

    const selectedAnswers = answer.selectedAnswers || [];

    const allowedOptions = new Set(
      (question.options || []).map((option) => option.text)
    );

    if (
      selectedAnswers.some(
        (selected) => !allowedOptions.has(selected)
      )
    ) {
      throw createError(
        "One or more selected options are invalid",
        400
      );
    }

    return {
      questionId: answer.questionId,
      selectedAnswers,
      writtenAnswer: answer.writtenAnswer || "",
    };
  });

  const score = calculateAssessmentScore(
    questions,
    normalizedAnswers
  );

  attempt.answers = score.evaluatedAnswers;
  attempt.totalMarks = score.totalMarks;
  attempt.obtainedMarks = score.obtainedMarks;
  attempt.percentage = score.percentage;

  attempt.status =
    score.pendingEvaluationCount > 0
      ? "submitted"
      : "evaluated";

  attempt.submittedAt = now;

  attempt.timeTaken = Math.min(
    Math.floor((now - attempt.startedAt) / 1000),
    assessment.duration * 60
  );

  // A pass/fail result is final only when all answers are evaluated.
  attempt.passed =
    attempt.status === "evaluated"
      ? attempt.obtainedMarks >= assessment.passingMarks
      : null;

  await attempt.save();

  return {
    attempt,
    pendingEvaluationCount: score.pendingEvaluationCount,
  };
};

// Get the candidate's own attempts.
const getMyAttempts = async (userId, filters) => {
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

  const [attempts, totalAttempts] = await Promise.all([
    AssessmentAttempt.find(query)
      .populate("assessmentId", "title category difficulty duration")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    AssessmentAttempt.countDocuments(query),
  ]);

  return {
    attempts,
    pagination: {
      totalAttempts,
      currentPage: Number(page),
      totalPages: Math.ceil(totalAttempts / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Get one attempt's result, ensuring ownership.
const getAttemptResult = async (attemptId, userId) => {
  const attempt = await AssessmentAttempt.findOne({
    _id: attemptId,
    userId,
  }).populate(
    "assessmentId",
    "title category difficulty duration passingMarks"
  );

  if (!attempt) {
    throw createError("Assessment attempt not found", 404);
  }

  if (attempt.status === "in-progress") {
    throw createError(
      "Submit your assessment before viewing the result",
      400
    );
  }

  const questionIds = attempt.answers.map(
    (answer) => answer.questionId
  );

  const questions = await AssessmentQuestion.find({
    _id: { $in: questionIds },
  }).select("question questionType options explanation marks");

  const questionMap = new Map(
    questions.map((question) => [
      question._id.toString(),
      question,
    ])
  );

  // Return answer details only after submission.
  const answerDetails = attempt.answers.map((answer) => ({
    question: questionMap.get(answer.questionId.toString()),
    selectedAnswers: answer.selectedAnswers,
    writtenAnswer: answer.writtenAnswer,
    isCorrect: answer.isCorrect,
    marksObtained: answer.marksObtained,
  }));

  return {
    attempt,
    answerDetails,
  };
};

module.exports = {
  startAssessment,
  submitAssessment,
  getMyAttempts,
  getAttemptResult,
};
