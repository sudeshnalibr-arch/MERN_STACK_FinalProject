
const {
  Assessment,
  AssessmentQuestion,
  AssessmentAttempt,
} = require("../../models");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const calculateTotalMarks = (questions) =>
  questions.reduce((total, question) => total + question.marks, 0);

// Create assessment and its questions.
const createAssessment = async (data, userId) => {
  const {
    questions,
    passingMarks,
    ...assessmentData
  } = data;

  const totalMarks = calculateTotalMarks(questions);

  if (passingMarks > totalMarks) {
    throw createError(
      "Passing marks cannot exceed total marks",
      400
    );
  }

  if (
    assessmentData.startDate &&
    assessmentData.endDate &&
    new Date(assessmentData.startDate) >=
      new Date(assessmentData.endDate)
  ) {
    throw createError(
      "End date must be later than start date",
      400
    );
  }

  const assessment = await Assessment.create({
    ...assessmentData,
    passingMarks,
    totalMarks,
    createdBy: userId,
  });

  try {
    const questionDocuments = questions.map(
      (question, index) => ({
        ...question,
        assessmentId: assessment._id,
        order: question.order || index + 1,
      })
    );

    await AssessmentQuestion.insertMany(questionDocuments);

    return assessment;
  } catch (error) {
    // Avoid leaving an assessment without its questions.
    await Assessment.findByIdAndDelete(assessment._id);
    throw error;
  }
};

// List assessments with filters and pagination.
const getAllAssessments = async (filters, currentUser) => {
  const {
    page = 1,
    limit = 10,
    category,
    difficulty,
    search,
    isPublished,
  } = filters;

  const query = {};

  // Candidates can only see published assessments.
  if (currentUser.role === "candidate") {
    query.isPublished = true;
  } else if (isPublished !== undefined) {
    query.isPublished = isPublished;
  }

  if (category) {
    query.category = category;
  }

  if (difficulty) {
    query.difficulty = difficulty;
  }

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    query.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [assessments, totalAssessments] = await Promise.all([
    Assessment.find(query)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    Assessment.countDocuments(query),
  ]);

  return {
    assessments,
    pagination: {
      totalAssessments,
      currentPage: Number(page),
      totalPages: Math.ceil(totalAssessments / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Get assessment details and safe question data.
const getAssessmentById = async (assessmentId, currentUser) => {
  const query = { _id: assessmentId };

  if (currentUser.role === "candidate") {
    query.isPublished = true;
  }

  const assessment = await Assessment.findOne(query)
    .populate("createdBy", "name email");

  if (!assessment) {
    throw createError("Assessment not found", 404);
  }

  const questions = await AssessmentQuestion.find({
    assessmentId,
  })
    .select("-correctAnswers -explanation")
    .sort({ order: 1 });

  return {
    assessment,
    questions,
  };
};

// Update assessment details.
// const updateAssessment = async (
//   assessmentId,
//   updateData,
//   currentUser
// ) => {
//   const assessment = await Assessment.findById(assessmentId);

//   if (!assessment) {
//     throw createError("Assessment not found", 404);
//   }

//   const isAdmin = currentUser.role === "admin";

//   const isOwner =
//     assessment.createdBy.toString() ===
//     currentUser._id.toString();

//   if (!isAdmin && !isOwner) {
//     throw createError(
//       "You are not allowed to update this assessment",
//       403
//     );
//   }

//   // Do not change scoring rules after candidates have started.
//   const existingAttempts = await AssessmentAttempt.exists({
//     assessmentId,
//   });

//   if (
//     existingAttempts &&
//     (
//       updateData.passingMarks !== undefined ||
//       updateData.duration !== undefined
//     )
//   ) {
//     throw createError(
//       "Duration and passing marks cannot be changed after an attempt has started",
//       409
//     );
//   }

//   const nextStartDate =
//     updateData.startDate !== undefined
//       ? updateData.startDate
//       : assessment.startDate;

//   const nextEndDate =
//     updateData.endDate !== undefined
//       ? updateData.endDate
//       : assessment.endDate;

//   if (
//     nextStartDate &&
//     nextEndDate &&
//     new Date(nextStartDate) >= new Date(nextEndDate)
//   ) {
//     throw createError(
//       "End date must be later than start date",
//       400
//     );
//   }

//   if (
//     updateData.passingMarks !== undefined &&
//     updateData.passingMarks > assessment.totalMarks
//   ) {
//     throw createError(
//       "Passing marks cannot exceed total marks",
//       400
//     );
//   }

//   Object.assign(assessment, updateData);

//   await assessment.save();

//   return assessment;
// };

const updateAssessment = async (
  assessmentId,
  updateData,
  currentUser
) => {
  const assessment = await Assessment.findById(assessmentId);

  if (!assessment) {
    throw createError("Assessment not found", 404);
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    assessment.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to update this assessment",
      403
    );
  }

  const existingAttempts = await AssessmentAttempt.exists({
    assessmentId,
  });

  const hasQuestionUpdates = updateData.questions !== undefined;

  if (existingAttempts && hasQuestionUpdates) {
    throw createError(
      "Questions cannot be changed after a candidate has started this assessment",
      409
    );
  }

  if (
    existingAttempts &&
    (
      updateData.passingMarks !== undefined ||
      updateData.duration !== undefined
    )
  ) {
    throw createError(
      "Duration and passing marks cannot be changed after an attempt has started",
      409
    );
  }

  const nextStartDate =
    updateData.startDate !== undefined
      ? updateData.startDate
      : assessment.startDate;

  const nextEndDate =
    updateData.endDate !== undefined
      ? updateData.endDate
      : assessment.endDate;

  if (
    nextStartDate &&
    nextEndDate &&
    new Date(nextStartDate) >= new Date(nextEndDate)
  ) {
    throw createError(
      "End date must be later than start date",
      400
    );
  }

  let nextTotalMarks = assessment.totalMarks;

  if (hasQuestionUpdates) {
    if (
      !Array.isArray(updateData.questions) ||
      updateData.questions.length === 0
    ) {
      throw createError("At least one question is required", 400);
    }

    nextTotalMarks = updateData.questions.reduce(
      (total, question) => total + Number(question.marks || 0),
      0
    );
  }

  const nextPassingMarks =
    updateData.passingMarks !== undefined
      ? Number(updateData.passingMarks)
      : assessment.passingMarks;

  if (nextPassingMarks > nextTotalMarks) {
    throw createError(
      "Passing marks cannot exceed total marks",
      400
    );
  }

  const {
    questions,
    title,
    description,
    category,
    difficulty,
    duration,
    passingMarks,
    isPublished,
    startDate,
    endDate,
  } = updateData;

  const oldAssessmentValues = {
    title: assessment.title,
    description: assessment.description,
    category: assessment.category,
    difficulty: assessment.difficulty,
    duration: assessment.duration,
    passingMarks: assessment.passingMarks,
    isPublished: assessment.isPublished,
    startDate: assessment.startDate,
    endDate: assessment.endDate,
    totalMarks: assessment.totalMarks,
  };

  Object.assign(assessment, {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(category !== undefined && { category }),
    ...(difficulty !== undefined && { difficulty }),
    ...(duration !== undefined && { duration }),
    ...(passingMarks !== undefined && { passingMarks }),
    ...(isPublished !== undefined && { isPublished }),
    ...(startDate !== undefined && { startDate }),
    ...(endDate !== undefined && { endDate }),
    totalMarks: nextTotalMarks,
  });

  await assessment.validate();

  if (!hasQuestionUpdates) {
    await assessment.save();
    return assessment;
  }

  const oldQuestions = await AssessmentQuestion.find({
    assessmentId: assessment._id,
  }).lean();

  const newQuestions = questions.map((question, index) => {
    const { _id, ...questionData } = question;

    return {
      ...questionData,
      assessmentId: assessment._id,
      order: questionData.order ?? index + 1,
    };
  });

  const insertedQuestions = await AssessmentQuestion.insertMany(
    newQuestions
  );

  let oldQuestionsDeleted = false;

  try {
    await AssessmentQuestion.deleteMany({
      assessmentId: assessment._id,
      _id: { $in: oldQuestions.map((question) => question._id) },
    });

    oldQuestionsDeleted = true;

    await assessment.save();

    return assessment;
  } catch (error) {
    // Remove newly inserted questions.
    await AssessmentQuestion.deleteMany({
      _id: { $in: insertedQuestions.map((question) => question._id) },
    });

    // Restore the original questions if they were deleted.
    if (oldQuestionsDeleted && oldQuestions.length > 0) {
      await AssessmentQuestion.insertMany(oldQuestions);
    }

    // Restore assessment values in memory.
    Object.assign(assessment, oldAssessmentValues);

    throw error;
  }
};

// Delete an assessment only when no attempts exist.
const deleteAssessment = async (
  assessmentId,
  currentUser
) => {
  const assessment = await Assessment.findById(assessmentId);

  if (!assessment) {
    throw createError("Assessment not found", 404);
  }

  const isAdmin = currentUser.role === "admin";

  const isOwner =
    assessment.createdBy.toString() ===
    currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to delete this assessment",
      403
    );
  }

  const existingAttempts = await AssessmentAttempt.exists({
    assessmentId,
  });

  if (existingAttempts) {
    throw createError(
      "This assessment has attempts. Unpublish it instead of deleting it.",
      409
    );
  }

  await AssessmentQuestion.deleteMany({ assessmentId });

  await assessment.deleteOne();

  return {
    message: "Assessment deleted successfully",
  };
};

module.exports = {
  createAssessment,
  getAllAssessments,
  getAssessmentById,
  updateAssessment,
  deleteAssessment,
};
