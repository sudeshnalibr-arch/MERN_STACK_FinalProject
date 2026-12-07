process.env.AI_MODE = "mock";

const request = require("supertest");
const app = require("../../src/app");

const {
  User,
  MockInterview,
  InterviewQuestion,
  InterviewResponse,
} = require("../../src/models");

const { generateAccessToken } = require("../../src/services/token.service");

// --------------------------------------------------
// TEST DATA
// --------------------------------------------------

const validInterviewData = {
  role: "Node.js Developer",
  experienceLevel: "junior",
  difficulty: "medium",
  totalQuestions: 3,
  questionType: "technical",
  skills: ["Node.js", "Express", "MongoDB"],
};

const validAnswer =
  "Node.js is a JavaScript runtime built on Chrome's V8 engine. It uses an event-driven, non-blocking I/O model.";

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

let candidate;
let candidateToken;

// Create a candidate user
const createCandidate = async () => {
  const user = await User.create({
    name: "AI Test Candidate",
    firstName: "AI",
    lastName: "Candidate",
    email: `ai-candidate-${Date.now()}-${Math.random()}@test.com`,
    password: "Password123!",
    role: "candidate",
  });

  return user;
};

// Generate authorization header
const getAuthHeader = (token = candidateToken) => ({
  Authorization: `Bearer ${token}`,
});

// Start an interview
// Keep this helper unchanged because it supplies default valid data.
const startInterview = async (token = candidateToken, data = {}) => {
  return request(app)
    .post("/api/ai-interviews/start")
    .set(getAuthHeader(token))
    .send({
      ...validInterviewData,
      ...data,
    });
};

// Extract interview and questions from the API response
const getInterviewData = (response) => {
  const data = response.body.data;

  return {
    interview: data.interview || data,
    questions: data.questions || [],
  };
};

// Create a started interview
const createStartedInterview = async () => {
  const response = await startInterview();

  expect(response.statusCode).toBe(201);

  const { interview, questions } = getInterviewData(response);

  return {
    interview,
    questions,
    interviewId: interview._id,
  };
};

// Submit an answer
const submitAnswer = async (
  interviewId,
  questionId,
  answer = validAnswer,
  token = candidateToken,
) => {
  return request(app)
    .post(`/api/ai-interviews/${interviewId}/answer`)
    .set(getAuthHeader(token))
    .send({
      questionId,
      answer,
    });
};

// Answer all interview questions
const answerAllQuestions = async (interviewId, questions) => {
  for (const question of questions) {
    const response = await submitAnswer(interviewId, question._id);

    expect(response.statusCode).toBe(201);
  }
};

// --------------------------------------------------
// TEST SETUP
// --------------------------------------------------

beforeEach(async () => {
  candidate = await createCandidate();
  candidateToken = generateAccessToken(candidate);
});

// ==================================================
// 1. START INTERVIEW
// ==================================================

describe("POST /api/ai-interviews/start", () => {
  test("should start a mock interview successfully", async () => {
    const response = await startInterview();

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();

    const { interview, questions } = getInterviewData(response);

    expect(interview._id).toBeDefined();
    expect(interview.status).toBe("in-progress");
    expect(questions.length).toBe(3);
  });

  test("should create interview questions in the database", async () => {
    const response = await startInterview();

    expect(response.statusCode).toBe(201);

    const { interview, questions } = getInterviewData(response);

    const savedQuestions = await InterviewQuestion.find({
      mockInterviewId: interview._id,
    });

    expect(savedQuestions.length).toBe(3);
    expect(questions.length).toBe(3);
  });

  test("should not expose expected answers to the candidate", async () => {
    const response = await startInterview();

    expect(response.statusCode).toBe(201);

    const { questions } = getInterviewData(response);

    questions.forEach((question) => {
      expect(question.expectedAnswer).toBeUndefined();
    });
  });

  test("should use the requested difficulty level", async () => {
    const response = await startInterview(candidateToken, {
      difficulty: "easy",
    });

    expect(response.statusCode).toBe(201);

    const { interview } = getInterviewData(response);

    expect(interview.difficulty).toBe("easy");
  });

  test("should use the requested question type", async () => {
    const response = await startInterview(candidateToken, {
      questionType: "behavioral",
    });

    expect(response.statusCode).toBe(201);

    const { interview } = getInterviewData(response);

    const savedInterview = await MockInterview.findById(interview._id);

    expect(savedInterview).toBeDefined();
    expect(savedInterview.questionType).toBe("behavioral");
  });

  test("should reject a request without authentication", async () => {
    const response = await request(app)
      .post("/api/ai-interviews/start")
      .send(validInterviewData);

    expect(response.statusCode).toBe(401);
  });

  test("should reject a user with a non-candidate role", async () => {
    const recruiter = await User.create({
      name: "Test Recruiter",
      firstName: "Test",
      lastName: "Recruiter",
      email: `recruiter-${Date.now()}@test.com`,
      password: "Password123!",
      role: "recruiter",
    });

    const recruiterToken = generateAccessToken(recruiter);

    const response = await startInterview(recruiterToken);

    expect(response.statusCode).toBe(403);
  });

  test("should reject an invalid experience level", async () => {
    const response = await startInterview(candidateToken, {
      experienceLevel: "expert",
    });

    expect(response.statusCode).toBe(400);
  });

  test("should reject an invalid difficulty level", async () => {
    const response = await startInterview(candidateToken, {
      difficulty: "very-hard",
    });

    expect(response.statusCode).toBe(400);
  });

  test("should reject an invalid question type", async () => {
    const response = await startInterview(candidateToken, {
      questionType: "coding-only",
    });

    expect(response.statusCode).toBe(400);
  });

  test("should reject fewer than 3 questions", async () => {
    const response = await startInterview(candidateToken, {
      totalQuestions: 2,
    });

    expect(response.statusCode).toBe(400);
  });

  test("should reject more than 20 questions", async () => {
    const response = await startInterview(candidateToken, {
      totalQuestions: 21,
    });

    expect(response.statusCode).toBe(400);
  });

  // Direct requests are important here.
  // Do not use startInterview(), because it merges validInterviewData.

  test("should reject a missing role", async () => {
    const { role, ...invalidData } = validInterviewData;

    const response = await request(app)
      .post("/api/ai-interviews/start")
      .set(getAuthHeader())
      .send(invalidData);

    expect(response.statusCode).toBe(400);
  });

  test("should reject a missing experience level", async () => {
    const { experienceLevel, ...invalidData } = validInterviewData;

    const response = await request(app)
      .post("/api/ai-interviews/start")
      .set(getAuthHeader())
      .send(invalidData);

    expect(response.statusCode).toBe(400);
  });
});

// ==================================================
// 2. GET MY INTERVIEWS
// ==================================================

describe("GET /api/ai-interviews/my-interviews", () => {
  test("should get the candidate's interviews", async () => {
    await startInterview();

    const response = await request(app)
      .get("/api/ai-interviews/my-interviews")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.length).toBe(1);
  });

  test("should return an empty array when no interviews exist", async () => {
    const response = await request(app)
      .get("/api/ai-interviews/my-interviews")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
  });

  test("should return pagination information", async () => {
    await startInterview();

    const response = await request(app)
      .get("/api/ai-interviews/my-interviews?page=1&limit=10")
      .set(getAuthHeader());
    
    expect(response.statusCode).toBe(200);

    const pagination =
      response.body.pagination || response.body.data?.pagination;

    expect(pagination).toBeDefined();
    expect(pagination.currentPage).toBe(1);
    expect(pagination.pageSize).toBe(10);
    expect(pagination.totalInterviews).toBe(1);
    expect(pagination.totalPages).toBe(1);
  });

  test("should filter interviews by status", async () => {
    await startInterview();

    const response = await request(app)
      .get("/api/ai-interviews/my-interviews?status=in-progress")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.data.length).toBe(1);
    expect(response.body.data[0].status).toBe("in-progress");
  });

  test("should reject an invalid status filter", async () => {
    const response = await request(app)
      .get("/api/ai-interviews/my-interviews?status=scheduled")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should reject an invalid page number", async () => {
    const response = await request(app)
      .get("/api/ai-interviews/my-interviews?page=0")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should reject a limit greater than 50", async () => {
    const response = await request(app)
      .get("/api/ai-interviews/my-interviews?limit=100")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should not return another candidate's interviews", async () => {
    await startInterview();

    const anotherCandidate = await createCandidate();
    const anotherToken = generateAccessToken(anotherCandidate);

    const response = await request(app)
      .get("/api/ai-interviews/my-interviews")
      .set(getAuthHeader(anotherToken));

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveLength(0);
  });

  test("should reject an unauthenticated request", async () => {
    const response = await request(app).get("/api/ai-interviews/my-interviews");

    expect(response.statusCode).toBe(401);
  });
});

// ==================================================
// 3. GET INTERVIEW QUESTIONS
// ==================================================

describe("GET /api/ai-interviews/:interviewId/questions", () => {
  test("should get questions for an interview", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/questions`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.questions).toHaveLength(3);
  });

  test("should not expose expected answers", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/questions`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);

    response.body.data.questions.forEach((question) => {
      expect(question.expectedAnswer).toBeUndefined();
    });
  });

  test("should mark unanswered questions as not answered", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/questions`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);

    response.body.data.questions.forEach((question) => {
      expect(question.isAnswered).toBe(false);
    });
  });

  test("should mark a question as answered after submission", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await submitAnswer(interviewId, questions[0]._id);

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/questions`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);

    const answeredQuestion = response.body.data.questions.find(
      (question) => question._id === questions[0]._id,
    );

    expect(answeredQuestion.isAnswered).toBe(true);
  });

  test("should return 404 for a non-existing interview", async () => {
    const invalidId = "507f1f77bcf86cd799439011";

    const response = await request(app)
      .get(`/api/ai-interviews/${invalidId}/questions`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(404);
  });

  test("should reject an invalid interview ID", async () => {
    const response = await request(app)
      .get("/api/ai-interviews/invalid-id/questions")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should not allow another candidate to access the questions", async () => {
    const { interviewId } = await createStartedInterview();

    const anotherCandidate = await createCandidate();
    const anotherToken = generateAccessToken(anotherCandidate);

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/questions`)
      .set(getAuthHeader(anotherToken));

    expect(response.statusCode).toBe(404);
  });
});

// ==================================================
// 4. SUBMIT ANSWER
// ==================================================

describe("POST /api/ai-interviews/:interviewId/answer", () => {
  test("should submit an answer successfully", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const response = await submitAnswer(interviewId, questions[0]._id);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
  });

  test("should save the answer in the database", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await submitAnswer(interviewId, questions[0]._id);

    const savedResponse = await InterviewResponse.findOne({
      mockInterviewId: interviewId,
      questionId: questions[0]._id,
      userId: candidate._id,
    });

    expect(savedResponse).toBeDefined();
    expect(savedResponse.answer).toBe(validAnswer);
  });

  test("should evaluate and save the submitted answer", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const response = await submitAnswer(interviewId, questions[0]._id);

    expect(response.statusCode).toBe(201);

    const savedResponse = await InterviewResponse.findOne({
      mockInterviewId: interviewId,
      questionId: questions[0]._id,
      userId: candidate._id,
    });

    expect(savedResponse).toBeDefined();
    expect(savedResponse.score).toBeGreaterThanOrEqual(0);
    expect(savedResponse.score).toBeLessThanOrEqual(100);
  });

  test("should save AI feedback for the submitted answer", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const response = await submitAnswer(interviewId, questions[0]._id);

    expect(response.statusCode).toBe(201);

    const savedResponse = await InterviewResponse.findOne({
      mockInterviewId: interviewId,
      questionId: questions[0]._id,
      userId: candidate._id,
    });

    expect(savedResponse).toBeDefined();
    expect(savedResponse.feedback).toBeDefined();
    expect(savedResponse.feedback.correctness).toBeTruthy();
    expect(savedResponse.feedback.technicalAccuracy).toBeTruthy();
  });

  test("should save strengths and improvements", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const response = await submitAnswer(interviewId, questions[0]._id);

    expect(response.statusCode).toBe(201);

    const savedResponse = await InterviewResponse.findOne({
      mockInterviewId: interviewId,
      questionId: questions[0]._id,
      userId: candidate._id,
    });

    expect(savedResponse).toBeDefined();
    expect(Array.isArray(savedResponse.strengths)).toBe(true);
    expect(Array.isArray(savedResponse.improvements)).toBe(true);
    expect(savedResponse.strengths.length).toBeGreaterThan(0);
    expect(savedResponse.improvements.length).toBeGreaterThan(0);
  });

  test("should reject submitting the same answer twice", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await submitAnswer(interviewId, questions[0]._id);

    const response = await submitAnswer(interviewId, questions[0]._id);

    expect(response.statusCode).toBe(409);
  });

  test("should reject an answer shorter than 2 characters", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const response = await submitAnswer(interviewId, questions[0]._id, "A");

    expect(response.statusCode).toBe(400);
  });

  test("should reject an empty answer", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const response = await submitAnswer(interviewId, questions[0]._id, "");

    expect(response.statusCode).toBe(400);
  });

  test("should reject an answer without questionId", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/answer`)
      .set(getAuthHeader())
      .send({
        answer: validAnswer,
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject an invalid question ID", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/answer`)
      .set(getAuthHeader())
      .send({
        questionId: "invalid-id",
        answer: validAnswer,
      });

    expect(response.statusCode).toBe(400);
  });

  test("should return 404 for a question that does not belong to the interview", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/answer`)
      .set(getAuthHeader())
      .send({
        questionId: "507f1f77bcf86cd799439011",
        answer: validAnswer,
      });

    expect(response.statusCode).toBe(404);
  });

  test("should return 404 for a non-existing interview", async () => {
    const response = await request(app)
      .post("/api/ai-interviews/507f1f77bcf86cd799439011/answer")
      .set(getAuthHeader())
      .send({
        questionId: "507f1f77bcf86cd799439012",
        answer: validAnswer,
      });

    expect(response.statusCode).toBe(404);
  });

  test("should not allow another candidate to submit an answer", async () => {
    const { interviewId, questions } = await createStartedInterview();

    const anotherCandidate = await createCandidate();
    const anotherToken = generateAccessToken(anotherCandidate);

    const response = await submitAnswer(
      interviewId,
      questions[0]._id,
      validAnswer,
      anotherToken,
    );

    expect(response.statusCode).toBe(404);
  });

  test("should reject an answer after the interview is completed", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    const completeResponse = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    expect(completeResponse.statusCode).toBe(200);

    const response = await submitAnswer(interviewId, questions[0]._id);

    expect(response.statusCode).toBe(400);
  });
});

// ==================================================
// 5. COMPLETE INTERVIEW
// ==================================================

describe("POST /api/ai-interviews/:interviewId/complete", () => {
  test("should complete an interview after all questions are answered", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const savedInterview = await MockInterview.findById(interviewId);

    expect(savedInterview.status).toBe("completed");
  });

  test("should calculate an overall score", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);

    const savedInterview = await MockInterview.findById(interviewId);

    expect(savedInterview.overallScore).toBeDefined();
    expect(savedInterview.overallScore).toBeGreaterThanOrEqual(0);
    expect(savedInterview.overallScore).toBeLessThanOrEqual(100);
  });

  test("should save the completed status in the database", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    const interview = await MockInterview.findById(interviewId);

    expect(interview.status).toBe("completed");
    expect(interview.completedAt).toBeDefined();
  });

  test("should reject completing an interview with unanswered questions", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toMatch(/answer all questions/i);
  });

  test("should reject completing an interview twice", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should return 404 for a non-existing interview", async () => {
    const response = await request(app)
      .post("/api/ai-interviews/507f1f77bcf86cd799439011/complete")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(404);
  });

  test("should not allow another candidate to complete the interview", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    const anotherCandidate = await createCandidate();
    const anotherToken = generateAccessToken(anotherCandidate);

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader(anotherToken));

    expect(response.statusCode).toBe(404);
  });
});

// ==================================================
// 6. GET INTERVIEW RESULT
// ==================================================

describe("GET /api/ai-interviews/:interviewId/result", () => {
  // Helper to create and complete an interview
  const completeAnInterview = async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    const response = await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);

    return interviewId;
  };

  test("should get the result of a completed interview", async () => {
    const interviewId = await completeAnInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/result`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
  });

  test("should include the overall score in the result", async () => {
    const interviewId = await completeAnInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/result`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);

    const savedInterview = await MockInterview.findById(interviewId);

    expect(savedInterview.overallScore).toBeDefined();
    expect(savedInterview.overallScore).toBeGreaterThanOrEqual(0);
    expect(savedInterview.overallScore).toBeLessThanOrEqual(100);
  });

  test("should include individual question responses", async () => {
    const interviewId = await completeAnInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/result`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.data.responses).toBeDefined();
    expect(response.body.data.responses).toHaveLength(3);
  });

  test("should return 404 when the interview is not completed", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/result`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(404);
  });

  test("should not return another candidate's result", async () => {
    const interviewId = await completeAnInterview();

    const anotherCandidate = await createCandidate();
    const anotherToken = generateAccessToken(anotherCandidate);

    const response = await request(app)
      .get(`/api/ai-interviews/${interviewId}/result`)
      .set(getAuthHeader(anotherToken));

    expect(response.statusCode).toBe(404);
  });

  test("should return 404 for a non-existing interview", async () => {
    const response = await request(app)
      .get("/api/ai-interviews/507f1f77bcf86cd799439011/result")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(404);
  });
});

// ==================================================
// 7. CANCEL INTERVIEW
// ==================================================

describe("PATCH /api/ai-interviews/:interviewId/cancel", () => {
  test("should cancel an in-progress interview", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app)
      .patch(`/api/ai-interviews/${interviewId}/cancel`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("cancelled");
  });

  test("should update the interview status in the database", async () => {
    const { interviewId } = await createStartedInterview();

    await request(app)
      .patch(`/api/ai-interviews/${interviewId}/cancel`)
      .set(getAuthHeader());

    const interview = await MockInterview.findById(interviewId);

    expect(interview.status).toBe("cancelled");
    expect(interview.completedAt).toBeDefined();
  });

  test("should reject cancelling an already cancelled interview", async () => {
    const { interviewId } = await createStartedInterview();

    await request(app)
      .patch(`/api/ai-interviews/${interviewId}/cancel`)
      .set(getAuthHeader());

    const response = await request(app)
      .patch(`/api/ai-interviews/${interviewId}/cancel`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should reject cancelling a completed interview", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await answerAllQuestions(interviewId, questions);

    await request(app)
      .post(`/api/ai-interviews/${interviewId}/complete`)
      .set(getAuthHeader());

    const response = await request(app)
      .patch(`/api/ai-interviews/${interviewId}/cancel`)
      .set(getAuthHeader());

    expect(response.statusCode).toBe(400);
  });

  test("should return 404 for a non-existing interview", async () => {
    const response = await request(app)
      .patch("/api/ai-interviews/507f1f77bcf86cd799439011/cancel")
      .set(getAuthHeader());

    expect(response.statusCode).toBe(404);
  });

  test("should not allow another candidate to cancel the interview", async () => {
    const { interviewId } = await createStartedInterview();

    const anotherCandidate = await createCandidate();
    const anotherToken = generateAccessToken(anotherCandidate);

    const response = await request(app)
      .patch(`/api/ai-interviews/${interviewId}/cancel`)
      .set(getAuthHeader(anotherToken));

    expect(response.statusCode).toBe(404);
  });

  test("should reject an unauthenticated request", async () => {
    const { interviewId } = await createStartedInterview();

    const response = await request(app).patch(
      `/api/ai-interviews/${interviewId}/cancel`,
    );

    expect(response.statusCode).toBe(401);
  });
});

// ==================================================
// 8. MODEL RELATIONSHIPS AND DATA INTEGRITY
// ==================================================

describe("AI Interview data integrity", () => {
  test("should associate an interview with the logged-in candidate", async () => {
    const { interviewId } = await createStartedInterview();

    const interview = await MockInterview.findById(interviewId);

    expect(interview.userId.toString()).toBe(candidate._id.toString());
  });

  test("should associate generated questions with the interview", async () => {
    const { interviewId } = await createStartedInterview();

    const questions = await InterviewQuestion.find({
      mockInterviewId: interviewId,
    });

    expect(questions.length).toBe(3);

    questions.forEach((question) => {
      expect(question.mockInterviewId.toString()).toBe(interviewId);
    });
  });

  test("should associate submitted responses with the correct candidate", async () => {
    const { interviewId, questions } = await createStartedInterview();

    await submitAnswer(interviewId, questions[0]._id);

    const savedResponse = await InterviewResponse.findOne({
      mockInterviewId: interviewId,
      questionId: questions[0]._id,
    });

    expect(savedResponse.userId.toString()).toBe(candidate._id.toString());
  });
});
