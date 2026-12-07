
const normalizeAnswer = (answer) =>
  String(answer).trim().toLowerCase();

const arraysMatch = (submitted, correct) => {
  if (submitted.length !== correct.length) {
    return false;
  }

  const submittedSet = new Set(submitted.map(normalizeAnswer));
  const correctSet = new Set(correct.map(normalizeAnswer));

  if (submittedSet.size !== correctSet.size) {
    return false;
  }

  return [...correctSet].every((answer) =>
    submittedSet.has(answer)
  );
};

// Evaluate one objective question.
const evaluateObjectiveAnswer = (question, answer) => {
  const submittedAnswers = answer.selectedAnswers || [];
  const correctAnswers = question.correctAnswers || [];

  if (
    !["mcq", "multiple-select", "true-false"].includes(
      question.questionType
    )
  ) {
    return {
      isCorrect: null,
      marksObtained: 0,
      pendingEvaluation: true,
    };
  }

  const isCorrect = arraysMatch(
    submittedAnswers,
    correctAnswers
  );

  return {
    isCorrect,
    marksObtained: isCorrect ? question.marks : 0,
    pendingEvaluation: false,
  };
};

// Evaluate all answers in an attempt.
const calculateAssessmentScore = (questions, submittedAnswers) => {
  const answerMap = new Map(
    submittedAnswers.map((answer) => [
      answer.questionId.toString(),
      answer,
    ])
  );

  let obtainedMarks = 0;
  let totalMarks = 0;
  let pendingEvaluationCount = 0;

  const evaluatedAnswers = questions.map((question) => {
    const questionId = question._id.toString();

    const submittedAnswer = answerMap.get(questionId) || {
      questionId: question._id,
      selectedAnswers: [],
      writtenAnswer: "",
    };

    totalMarks += question.marks;

    const evaluation = evaluateObjectiveAnswer(
      question,
      submittedAnswer
    );

    obtainedMarks += evaluation.marksObtained;

    if (evaluation.pendingEvaluation) {
      pendingEvaluationCount += 1;
    }

    return {
      questionId: question._id,
      selectedAnswers: submittedAnswer.selectedAnswers || [],
      writtenAnswer: submittedAnswer.writtenAnswer || "",
      isCorrect: evaluation.isCorrect,
      marksObtained: evaluation.marksObtained,
    };
  });

  const percentage =
    totalMarks > 0
      ? Number(((obtainedMarks / totalMarks) * 100).toFixed(2))
      : 0;

  return {
    evaluatedAnswers,
    totalMarks,
    obtainedMarks,
    percentage,
    pendingEvaluationCount,
  };
};

// Finalize an assessment after manual evaluation.
const finalizeAssessmentScore = (
  attempt,
  passingMarks
) => {
  const percentage =
    attempt.totalMarks > 0
      ? Number(
          ((attempt.obtainedMarks / attempt.totalMarks) * 100)
            .toFixed(2)
        )
      : 0;

  attempt.percentage = percentage;
  attempt.passed = attempt.obtainedMarks >= passingMarks;
  attempt.status = "evaluated";

  return attempt;
};

module.exports = {
  evaluateObjectiveAnswer,
  calculateAssessmentScore,
  finalizeAssessmentScore,
};
