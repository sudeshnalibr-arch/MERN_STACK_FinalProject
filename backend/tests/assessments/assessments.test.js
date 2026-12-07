
const request = require("supertest");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const app = require("../../src/app");

const {
  User,
  Assessment,
  AssessmentQuestion,
  AssessmentAttempt,
} = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

// ============================================
// TEST HELPERS
// ============================================

const createTestUser = async (overrides = {}) => {
  const passwordHash = await bcrypt.hash("Password@123", 10);

  return User.create({
    name: "Assessment Test User",
    email: `assessment_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2)}@example.com`,
    password: passwordHash,
    role: "candidate",
    isActive: true,
    ...overrides,
  });
};

const getAuthHeader = (user) => {
  const token = generateAccessToken(user);

  return {
    Authorization: `Bearer ${token}`,
  };
};

const createQuestionData = (overrides = {}) => ({
  question: "Which language runs in a browser?",
  questionType: "mcq",
  options: [
    { text: "JavaScript" },
    { text: "Python" },
    { text: "Java" },
    { text: "C++" },
  ],
  correctAnswers: ["JavaScript"],
  explanation: "JavaScript is supported by modern browsers.",
  marks: 5,
  difficulty: "easy",
  ...overrides,
});

const createAssessmentData = (overrides = {}) => ({
  title: "JavaScript Fundamentals",
  description: "Test your knowledge of JavaScript fundamentals.",
  category: "technical",
  difficulty: "easy",
  duration: 30,
  passingMarks: 5,
  isPublished: true,
  questions: [
    createQuestionData(),
    createQuestionData({
      question: "Which keyword declares a constant?",
      correctAnswers: ["const"],
      options: [
        { text: "var" },
        { text: "let" },
        { text: "const" },
        { text: "static" },
      ],
      marks: 5,
      order: 2,
    }),
  ],
  ...overrides,
});

const createTestAssessment = async (
  creator,
  overrides = {}
) => {
  const data = createAssessmentData(overrides);

  const {
    questions,
    ...assessmentData
  } = data;

  const assessment = await Assessment.create({
    ...assessmentData,
    createdBy: creator._id,
  });

  const questionDocuments = await AssessmentQuestion.insertMany(
    questions.map((question, index) => ({
      ...question,
      assessmentId: assessment._id,
      order: question.order || index + 1,
    }))
  );

  return {
    assessment,
    questions: questionDocuments,
  };
};

const createTestAttempt = async (
  assessment,
  candidate,
  questions,
  overrides = {}
) => {
  return AssessmentAttempt.create({
    assessmentId: assessment._id,
    userId: candidate._id,
    answers: questions.map((question) => ({
      questionId: question._id,
      selectedAnswers: [],
      writtenAnswer: "",
      isCorrect: null,
      marksObtained: 0,
    })),
    totalMarks: questions.reduce(
      (total, question) => total + question.marks,
      0
    ),
    obtainedMarks: 0,
    percentage: 0,
    status: "in-progress",
    startedAt: new Date(),
    ...overrides,
  });
};

// ============================================
// TEST DATA
// ============================================

describe("Assessment API", () => {
  let admin;
  let recruiter;
  let anotherRecruiter;
  let candidate;
  let anotherCandidate;

  let adminAuth;
  let recruiterAuth;
  let anotherRecruiterAuth;
  let candidateAuth;
  let anotherCandidateAuth;

  beforeEach(async () => {
    admin = await createTestUser({
      role: "admin",
      name: "Admin User",
    });

    recruiter = await createTestUser({
      role: "recruiter",
      name: "Recruiter User",
    });

    anotherRecruiter = await createTestUser({
      role: "recruiter",
      name: "Another Recruiter",
    });

    candidate = await createTestUser({
      role: "candidate",
      name: "Candidate User",
    });

    anotherCandidate = await createTestUser({
      role: "candidate",
      name: "Another Candidate",
    });

    adminAuth = getAuthHeader(admin);
    recruiterAuth = getAuthHeader(recruiter);
    anotherRecruiterAuth = getAuthHeader(anotherRecruiter);
    candidateAuth = getAuthHeader(candidate);
    anotherCandidateAuth = getAuthHeader(anotherCandidate);
  });

  // ==========================================
  // CREATE ASSESSMENT
  // ==========================================

  describe("POST /api/assessments", () => {
    test("should create an assessment successfully as recruiter", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(createAssessmentData());

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(
        "JavaScript Fundamentals"
      );
      expect(response.body.data.createdBy.toString()).toBe(
        recruiter._id.toString()
      );

      const questions = await AssessmentQuestion.find({
        assessmentId: response.body.data._id,
      });

      expect(questions).toHaveLength(2);
    });

    test("should create an assessment as admin", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(adminAuth)
        .send(createAssessmentData());

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    test("should reject unauthenticated requests", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .send(createAssessmentData());

      expect(response.status).toBe(401);
    });

    test("should reject candidate access", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(candidateAuth)
        .send(createAssessmentData());

      expect(response.status).toBe(403);
    });

    test("should reject missing title", async () => {
      const data = createAssessmentData();
      delete data.title;

      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(data);

      expect(response.status).toBe(400);
    });

    test("should reject invalid category", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            category: "invalid-category",
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject invalid difficulty", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            difficulty: "very-hard",
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject duration less than 1", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            duration: 0,
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject duration greater than 300", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            duration: 301,
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject missing questions", async () => {
      const data = createAssessmentData();
      delete data.questions;

      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(data);

      expect(response.status).toBe(400);
    });

    test("should reject empty questions array", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            questions: [],
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject question with invalid question type", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            questions: [
              createQuestionData({
                questionType: "invalid",
              }),
            ],
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject passing marks greater than total marks", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            passingMarks: 100,
          })
        );

      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        /passing marks/i
      );
    });

    test("should reject end date earlier than start date", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            startDate: "2027-05-20T10:00:00.000Z",
            endDate: "2027-05-10T10:00:00.000Z",
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject invalid question marks", async () => {
      const response = await request(app)
        .post("/api/assessments")
        .set(recruiterAuth)
        .send(
          createAssessmentData({
            questions: [
              createQuestionData({
                marks: 0.1,
              }),
            ],
          })
        );

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // GET ALL ASSESSMENTS
  // ==========================================

  describe("GET /api/assessments", () => {
    test("should fetch assessments for admin", async () => {
      await createTestAssessment(recruiter);

      const response = await request(app)
        .get("/api/assessments")
        .set(adminAuth);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.pagination).toBeDefined();
    });

    test("should allow recruiter to view assessments", async () => {
      await createTestAssessment(recruiter);

      const response = await request(app)
        .get("/api/assessments")
        .set(recruiterAuth);

      expect(response.status).toBe(200);
    });

    test("should show only published assessments to candidates", async () => {
      await createTestAssessment(recruiter, {
        title: "Published Assessment",
        isPublished: true,
      });

      await createTestAssessment(recruiter, {
        title: "Draft Assessment",
        isPublished: false,
      });

      const response = await request(app)
        .get("/api/assessments")
        .set(candidateAuth);

      expect(response.status).toBe(200);

      expect(
        response.body.data.every(
          (assessment) => assessment.isPublished === true
        )
      ).toBe(true);

      expect(
        response.body.data.some(
          (assessment) => assessment.title === "Draft Assessment"
        )
      ).toBe(false);
    });

    test("should filter assessments by category", async () => {
      await createTestAssessment(recruiter, {
        category: "technical",
      });

      await createTestAssessment(recruiter, {
        category: "aptitude",
      });

      const response = await request(app)
        .get("/api/assessments?category=technical")
        .set(adminAuth);

      expect(response.status).toBe(200);

      expect(
        response.body.data.every(
          (item) => item.category === "technical"
        )
      ).toBe(true);
    });

    test("should filter assessments by difficulty", async () => {
      await createTestAssessment(recruiter, {
        difficulty: "easy",
      });

      await createTestAssessment(recruiter, {
        difficulty: "hard",
      });

      const response = await request(app)
        .get("/api/assessments?difficulty=hard")
        .set(adminAuth);

      expect(response.status).toBe(200);

      expect(
        response.body.data.every(
          (item) => item.difficulty === "hard"
        )
      ).toBe(true);
    });

    test("should search assessments by title", async () => {
      await createTestAssessment(recruiter, {
        title: "Node.js Interview Test",
      });

      await createTestAssessment(recruiter, {
        title: "Python Assessment",
      });

      const response = await request(app)
        .get("/api/assessments?search=Node.js")
        .set(adminAuth);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe(
        "Node.js Interview Test"
      );
    });

    test("should filter assessments by published status for admin", async () => {
      await createTestAssessment(recruiter, {
        isPublished: true,
      });

      await createTestAssessment(recruiter, {
        isPublished: false,
      });

      const response = await request(app)
        .get("/api/assessments?isPublished=false")
        .set(adminAuth);

      expect(response.status).toBe(200);

      expect(
        response.body.data.every(
          (item) => item.isPublished === false
        )
      ).toBe(true);
    });

    test("should support pagination", async () => {
      await createTestAssessment(recruiter, {
        title: "Assessment One",
      });

      await createTestAssessment(recruiter, {
        title: "Assessment Two",
      });

      const response = await request(app)
        .get("/api/assessments?page=1&limit=1")
        .set(adminAuth);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.currentPage).toBe(1);
      expect(response.body.pagination.pageSize).toBe(1);
    });

    test("should reject invalid category filter", async () => {
      const response = await request(app)
        .get("/api/assessments?category=invalid")
        .set(adminAuth);

      expect(response.status).toBe(400);
    });

    test("should reject invalid pagination", async () => {
      const response = await request(app)
        .get("/api/assessments?page=0")
        .set(adminAuth);

      expect(response.status).toBe(400);
    });

    test("should reject unauthenticated requests", async () => {
      const response = await request(app).get(
        "/api/assessments"
      );

      expect(response.status).toBe(401);
    });
  });

  // ==========================================
  // GET ASSESSMENT BY ID
  // ==========================================

  describe("GET /api/assessments/:assessmentId", () => {
    test("should fetch assessment details", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .get(`/api/assessments/${assessment._id}`)
        .set(adminAuth);

      expect(response.status).toBe(200);
      expect(response.body.data.assessment.title).toBe(
        assessment.title
      );
      expect(response.body.data.questions).toHaveLength(2);
    });

    test("should hide correct answers from assessment questions", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .get(`/api/assessments/${assessment._id}`)
        .set(candidateAuth);

      expect(response.status).toBe(200);

      response.body.data.questions.forEach((question) => {
        expect(question.correctAnswers).toBeUndefined();
        expect(question.explanation).toBeUndefined();
      });
    });

    test("should not expose unpublished assessments to candidates", async () => {
      const { assessment } = await createTestAssessment(
        recruiter,
        { isPublished: false }
      );

      const response = await request(app)
        .get(`/api/assessments/${assessment._id}`)
        .set(candidateAuth);

      expect(response.status).toBe(404);
    });

    test("should return 404 for a nonexistent assessment", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/assessments/${fakeId}`)
        .set(adminAuth);

      expect(response.status).toBe(404);
    });

    test("should reject an invalid assessment ID", async () => {
      const response = await request(app)
        .get("/api/assessments/invalid-id")
        .set(adminAuth);

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // UPDATE ASSESSMENT
  // ==========================================

  describe("PATCH /api/assessments/:assessmentId", () => {
    test("should allow owner recruiter to update assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({
          title: "Updated JavaScript Assessment",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe(
        "Updated JavaScript Assessment"
      );
    });

    test("should allow admin to update assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(adminAuth)
        .send({
          isPublished: false,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.isPublished).toBe(false);
    });

    test("should reject update by another recruiter", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(anotherRecruiterAuth)
        .send({
          title: "Unauthorized Update",
        });

      expect(response.status).toBe(403);
    });

    test("should reject candidate update", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(candidateAuth)
        .send({
          title: "Candidate Update",
        });

      expect(response.status).toBe(403);
    });

    test("should reject an empty update body", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({});

      expect(response.status).toBe(400);
    });

    test("should reject invalid update data", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({
          difficulty: "extreme",
        });

      expect(response.status).toBe(400);
    });

    test("should reject passing marks greater than total marks", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({
          passingMarks: 100,
        });

      expect(response.status).toBe(400);
    });

    test("should reject invalid date range", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({
          startDate: "2027-05-20T10:00:00.000Z",
          endDate: "2027-05-10T10:00:00.000Z",
        });

      expect(response.status).toBe(400);
    });

    test("should prevent changing duration after an attempt starts", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({
          duration: 60,
        });

      expect(response.status).toBe(409);
    });

    test("should prevent changing passing marks after an attempt starts", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .patch(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth)
        .send({
          passingMarks: 4,
        });

      expect(response.status).toBe(409);
    });

    test("should return 404 when assessment does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(`/api/assessments/${fakeId}`)
        .set(adminAuth)
        .send({
          title: "Updated title",
        });

      expect(response.status).toBe(404);
    });
  });

  // ==========================================
  // DELETE ASSESSMENT
  // ==========================================

  describe("DELETE /api/assessments/:assessmentId", () => {
    test("should allow owner recruiter to delete assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .delete(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const deleted = await Assessment.findById(
        assessment._id
      );

      expect(deleted).toBeNull();

      const remainingQuestions =
        await AssessmentQuestion.countDocuments({
          assessmentId: assessment._id,
        });

      expect(remainingQuestions).toBe(0);
    });

    test("should allow admin to delete assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .delete(`/api/assessments/${assessment._id}`)
        .set(adminAuth);

      expect(response.status).toBe(200);
    });

    test("should reject deletion by another recruiter", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .delete(`/api/assessments/${assessment._id}`)
        .set(anotherRecruiterAuth);

      expect(response.status).toBe(403);
    });

    test("should reject deletion by candidate", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .delete(`/api/assessments/${assessment._id}`)
        .set(candidateAuth);

      expect(response.status).toBe(403);
    });

    test("should prevent deletion when attempts exist", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .delete(`/api/assessments/${assessment._id}`)
        .set(recruiterAuth);

      expect(response.status).toBe(409);

      const stillExists = await Assessment.findById(
        assessment._id
      );

      expect(stillExists).not.toBeNull();
    });

    test("should return 404 when assessment does not exist", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/assessments/${fakeId}`)
        .set(adminAuth);

      expect(response.status).toBe(404);
    });
  });

  // ==========================================
  // START ASSESSMENT
  // ==========================================

  describe("POST /api/assessments/:assessmentId/start", () => {
    test("should allow candidate to start published assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.attemptId).toBeDefined();
      expect(response.body.data.questions).toHaveLength(2);
      expect(response.body.data.resumed).toBe(false);
    });

    test("should not expose correct answers when starting assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(200);

      response.body.data.questions.forEach((question) => {
        expect(question.correctAnswers).toBeUndefined();
        expect(question.explanation).toBeUndefined();
      });
    });

    test("should resume an existing in-progress attempt", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(200);
      expect(response.body.data.attemptId).toBe(
        attempt._id.toString()
      );
      expect(response.body.data.resumed).toBe(true);

      const attempts = await AssessmentAttempt.find({
        assessmentId: assessment._id,
        userId: candidate._id,
      });

      expect(attempts).toHaveLength(1);
    });

    test("should reject starting an unpublished assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter,
        { isPublished: false }
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(404);
    });

    test("should reject starting an assessment before its start date", async () => {
      const future = new Date(Date.now() + 24 * 60 * 60 * 1000);

      const { assessment } = await createTestAssessment(
        recruiter,
        { startDate: future }
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(400);
    });

    test("should reject starting an assessment after its deadline", async () => {
      const past = new Date(Date.now() - 24 * 60 * 60 * 1000);

      const { assessment } = await createTestAssessment(
        recruiter,
        { endDate: past }
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(400);
    });

    test("should reject assessment with no questions", async () => {
      const assessment = await Assessment.create({
        title: "Empty Assessment",
        description: "An assessment without any questions.",
        category: "technical",
        difficulty: "easy",
        duration: 30,
        passingMarks: 0,
        isPublished: true,
        createdBy: recruiter._id,
      });

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(400);
    });

    test("should reject recruiter from starting assessment", async () => {
      const { assessment } = await createTestAssessment(
        recruiter
      );

      const response = await request(app)
        .post(`/api/assessments/${assessment._id}/start`)
        .set(recruiterAuth);

      expect(response.status).toBe(403);
    });

    test("should return 404 for nonexistent assessment", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(`/api/assessments/${fakeId}/start`)
        .set(candidateAuth);

      expect(response.status).toBe(404);
    });
  });

  // ==========================================
  // SUBMIT ASSESSMENT
  // ==========================================

  describe("POST /api/assessments/attempts/:attemptId/submit", () => {
    test("should submit objective answers and calculate score", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [
            {
              questionId: questions[0]._id.toString(),
              selectedAnswers: ["JavaScript"],
            },
            {
              questionId: questions[1]._id.toString(),
              selectedAnswers: ["const"],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe("evaluated");
      expect(response.body.data.obtainedMarks).toBe(10);
      expect(response.body.data.totalMarks).toBe(10);
      expect(response.body.data.percentage).toBe(100);
      expect(response.body.data.passed).toBe(true);
      expect(
        response.body.data.pendingEvaluationCount
      ).toBe(0);
    });

    test("should calculate zero marks for incorrect answers", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [
            {
              questionId: questions[0]._id.toString(),
              selectedAnswers: ["Python"],
            },
            {
              questionId: questions[1]._id.toString(),
              selectedAnswers: ["var"],
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.data.obtainedMarks).toBe(0);
      expect(response.body.data.percentage).toBe(0);
      expect(response.body.data.passed).toBe(false);
    });

    test("should keep descriptive questions pending evaluation", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter, {
          questions: [
            createQuestionData({
              questionType: "descriptive",
              question: "Explain the event loop in JavaScript.",
              correctAnswers: [],
              marks: 10,
            }),
          ],
          passingMarks: 5,
        });

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [
            {
              questionId: questions[0]._id.toString(),
              writtenAnswer: "The event loop handles asynchronous callbacks.",
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("submitted");
      expect(response.body.data.pendingEvaluationCount).toBe(1);
      expect(response.body.data.passed).toBeNull();
    });

    test("should reject submitting answers for another candidate's attempt", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(anotherCandidateAuth)
        .send({
          answers: [],
        });

      expect(response.status).toBe(404);
    });

    test("should reject submitting an already submitted attempt", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions,
        {
          status: "evaluated",
          submittedAt: new Date(),
        }
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [],
        });

      expect(response.status).toBe(409);
    });

    test("should reject an unrelated question ID", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const unrelatedQuestionId =
        new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [
            {
              questionId: unrelatedQuestionId.toString(),
              selectedAnswers: ["JavaScript"],
            },
          ],
        });

      expect(response.status).toBe(400);
    });

    test("should reject an option that does not belong to the question", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [
            {
              questionId: questions[0]._id.toString(),
              selectedAnswers: ["Not an option"],
            },
          ],
        });

      expect(response.status).toBe(400);
    });

    test("should reject empty request body without answers", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({});

      expect(response.status).toBe(400);
    });

    test("should reject unauthenticated submission", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .send({
          answers: [],
        });

      expect(response.status).toBe(401);
    });

    test("should reject recruiter submission", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(recruiterAuth)
        .send({
          answers: [],
        });

      expect(response.status).toBe(403);
    });

    test("should reject an expired attempt", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter, {
          duration: 1,
        });

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions,
        {
          startedAt: new Date(Date.now() - 2 * 60 * 1000),
        }
      );

      const response = await request(app)
        .post(
          `/api/assessments/attempts/${attempt._id}/submit`
        )
        .set(candidateAuth)
        .send({
          answers: [],
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/expired/i);
    });
  });

  // ==========================================
  // GET MY ATTEMPTS
  // ==========================================

  describe("GET /api/assessments/attempts/my-attempts", () => {
    test("should fetch candidate's attempts", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .get("/api/assessments/attempts/my-attempts")
        .set(candidateAuth);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination).toBeDefined();
    });

    test("should not show another candidate's attempts", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .get("/api/assessments/attempts/my-attempts")
        .set(anotherCandidateAuth);

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(0);
    });

    test("should filter attempts by status", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions,
        { status: "in-progress" }
      );

      await createTestAttempt(
        assessment,
        anotherCandidate,
        questions,
        { status: "submitted" }
      );

      const response = await request(app)
        .get(
          "/api/assessments/attempts/my-attempts?status=in-progress"
        )
        .set(candidateAuth);

      expect(response.status).toBe(200);

      expect(
        response.body.data.every(
          (attempt) => attempt.status === "in-progress"
        )
      ).toBe(true);
    });

    test("should support pagination", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .get(
          "/api/assessments/attempts/my-attempts?page=1&limit=1"
        )
        .set(candidateAuth);

      expect(response.status).toBe(200);
      expect(response.body.pagination.currentPage).toBe(1);
      expect(response.body.pagination.pageSize).toBe(1);
    });

    test("should reject invalid attempt status filter", async () => {
      const response = await request(app)
        .get(
          "/api/assessments/attempts/my-attempts?status=invalid"
        )
        .set(candidateAuth);

      expect(response.status).toBe(400);
    });

    test("should reject recruiter access", async () => {
      const response = await request(app)
        .get("/api/assessments/attempts/my-attempts")
        .set(recruiterAuth);

      expect(response.status).toBe(403);
    });
  });

  // ==========================================
  // GET ATTEMPT RESULT
  // ==========================================

  describe("GET /api/assessments/attempts/:attemptId/result", () => {
    test("should fetch submitted attempt result", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions,
        {
          status: "evaluated",
          submittedAt: new Date(),
          obtainedMarks: 10,
          percentage: 100,
          passed: true,
        }
      );

      const response = await request(app)
        .get(
          `/api/assessments/attempts/${attempt._id}/result`
        )
        .set(candidateAuth);

      expect(response.status).toBe(200);
      expect(response.body.data.attempt.status).toBe(
        "evaluated"
      );
      expect(response.body.data.answerDetails).toBeDefined();
      expect(response.body.data.answerDetails).toHaveLength(2);
    });

    test("should reject viewing result before submission", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions
      );

      const response = await request(app)
        .get(
          `/api/assessments/attempts/${attempt._id}/result`
        )
        .set(candidateAuth);

      expect(response.status).toBe(400);
    });

    test("should prevent another candidate from viewing result", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions,
        {
          status: "evaluated",
          submittedAt: new Date(),
        }
      );

      const response = await request(app)
        .get(
          `/api/assessments/attempts/${attempt._id}/result`
        )
        .set(anotherCandidateAuth);

      expect(response.status).toBe(404);
    });

    test("should return 404 for nonexistent attempt", async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(
          `/api/assessments/attempts/${fakeId}/result`
        )
        .set(candidateAuth);

      expect(response.status).toBe(404);
    });

    test("should reject invalid attempt ID", async () => {
      const response = await request(app)
        .get("/api/assessments/attempts/invalid-id/result")
        .set(candidateAuth);

      expect(response.status).toBe(400);
    });

    test("should reject recruiter from viewing candidate result", async () => {
      const { assessment, questions } =
        await createTestAssessment(recruiter);

      const attempt = await createTestAttempt(
        assessment,
        candidate,
        questions,
        {
          status: "evaluated",
          submittedAt: new Date(),
        }
      );

      const response = await request(app)
        .get(
          `/api/assessments/attempts/${attempt._id}/result`
        )
        .set(recruiterAuth);

      expect(response.status).toBe(403);
    });
  });
});
