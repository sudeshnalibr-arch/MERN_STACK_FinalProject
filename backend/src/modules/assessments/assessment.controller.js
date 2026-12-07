
const assessmentService = require("./assessment.service");
const attemptService = require("./assessmentAttempt.service");

const asyncHandler = require("../../utils/asyncHandler");

// POST /api/assessments
const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.createAssessment(
    req.body,
    req.user._id
  );

  res.status(201).json({
    success: true,
    message: "Assessment created successfully",
    data: assessment,
  });
});

// GET /api/assessments
const getAllAssessments = asyncHandler(async (req, res) => {
  const result = await assessmentService.getAllAssessments(
    req.query,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Assessments fetched successfully",
    data: result.assessments,
    pagination: result.pagination,
  });
});

// GET /api/assessments/:assessmentId
const getAssessmentById = asyncHandler(async (req, res) => {
  const result = await assessmentService.getAssessmentById(
    req.params.assessmentId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Assessment details fetched successfully",
    data: result,
  });
});

// PATCH /api/assessments/:assessmentId
const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.updateAssessment(
    req.params.assessmentId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Assessment updated successfully",
    data: assessment,
  });
});

// DELETE /api/assessments/:assessmentId
const deleteAssessment = asyncHandler(async (req, res) => {
  const result = await assessmentService.deleteAssessment(
    req.params.assessmentId,
    req.user
  );

  res.status(200).json({
    success: true,
    ...result,
  });
});

// POST /api/assessments/:assessmentId/start
const startAssessment = asyncHandler(async (req, res) => {
  const result = await attemptService.startAssessment(
    req.params.assessmentId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: result.resumed
      ? "Existing assessment attempt resumed"
      : "Assessment started successfully",

    data: {
      attemptId: result.attempt._id,
      assessment: {
        title: result.assessment.title,
        duration: result.assessment.duration,
        totalMarks: result.assessment.totalMarks,
        passingMarks: result.assessment.passingMarks,
      },
      questions: result.questions,
      startedAt: result.attempt.startedAt,
      resumed: result.resumed,
    },
  });
});

// POST /api/assessments/attempts/:attemptId/submit
const submitAssessment = asyncHandler(async (req, res) => {
  const result = await attemptService.submitAssessment(
    req.params.attemptId,
    req.user._id,
    req.body.answers
  );

  res.status(200).json({
    success: true,
    message: "Assessment submitted successfully",
    data: {
      attemptId: result.attempt._id,
      status: result.attempt.status,
      totalMarks: result.attempt.totalMarks,
      obtainedMarks: result.attempt.obtainedMarks,
      percentage: result.attempt.percentage,
      passed: result.attempt.passed,
      pendingEvaluationCount: result.pendingEvaluationCount,
    },
  });
});

// GET /api/assessments/attempts/my-attempts
const getMyAttempts = asyncHandler(async (req, res) => {
  const result = await attemptService.getMyAttempts(
    req.user._id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Assessment attempts fetched successfully",
    data: result.attempts,
    pagination: result.pagination,
  });
});

// GET /api/assessments/attempts/:attemptId/result
const getAttemptResult = asyncHandler(async (req, res) => {
  const result = await attemptService.getAttemptResult(
    req.params.attemptId,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Assessment result fetched successfully",
    data: result,
  });
});

module.exports = {
  createAssessment,
  getAllAssessments,
  getAssessmentById,
  updateAssessment,
  deleteAssessment,
  startAssessment,
  submitAssessment,
  getMyAttempts,
  getAttemptResult,
};
