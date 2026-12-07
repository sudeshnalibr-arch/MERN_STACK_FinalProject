
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../src/app");

const { User, MockInterview } = require("../../src/models");

const { generateAccessToken } = require("../../src/services/token.service");

describe("Mock Interview API Tests", () => {
  let candidate;
  let anotherCandidate;
  let recruiter;

  let candidateToken;
  let anotherCandidateToken;
  let recruiterToken;

  const BASE_URL = "/api/mock-interviews";

  // --------------------------------------------------
  // Reusable test helpers
  // --------------------------------------------------

  const createUser = async (role = "candidate") => {
    return User.create({
      name: `Test ${role} ${Date.now()} ${Math.random()}`,
      firstName: "Test",
      lastName: role,
      email: `${role}-${Date.now()}-${Math.random()}@example.com`,
      password: "Password@123",
      role,
      isActive: true,
    });
  };

  const createSession = async (userId, overrides = {}) => {
    return MockInterview.create({
      userId,
      role: "Node.js Developer",
      experienceLevel: "junior",
      difficulty: "medium",
      questionType: "technical",
      totalQuestions: 10,
      status: "scheduled",
      ...overrides,
    });
  };

  const authenticatedRequest = (method, endpoint, token = candidateToken) => {
    return request(app)[method](endpoint).set(
      "Authorization",
      `Bearer ${token}`
    );
  };

  // --------------------------------------------------
  // Setup
  // --------------------------------------------------

  beforeEach(async () => {
    candidate = await createUser("candidate");
    anotherCandidate = await createUser("candidate");
    recruiter = await createUser("recruiter");

    candidateToken = generateAccessToken(candidate);
    anotherCandidateToken = generateAccessToken(anotherCandidate);
    recruiterToken = generateAccessToken(recruiter);
  });

  // ==================================================
  // 1. CREATE MOCK INTERVIEW
  // POST /api/mock-interviews
  // ==================================================

  describe("POST /api/mock-interviews", () => {
    const validPayload = {
      role: "Node.js Developer",
      experienceLevel: "junior",
      difficulty: "medium",
      questionType: "technical",
      totalQuestions: 10,
    };

    it("should create a mock interview successfully", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send(validPayload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interview created successfully"
      );

      expect(response.body.data).toHaveProperty("_id");
      expect(response.body.data.role).toBe("Node.js Developer");
      expect(response.body.data.experienceLevel).toBe("junior");
      expect(response.body.data.difficulty).toBe("medium");
      expect(response.body.data.questionType).toBe("technical");
      expect(response.body.data.totalQuestions).toBe(10);
      expect(response.body.data.status).toBe("scheduled");

      expect(response.body.data.userId.toString()).toBe(
        candidate._id.toString()
      );

      const savedSession = await MockInterview.findById(
        response.body.data._id
      );

      expect(savedSession).not.toBeNull();
    });

    it("should use default difficulty and questionType when omitted", async () => {
      const payload = {
        role: "React Developer",
        experienceLevel: "fresher",
        totalQuestions: 5,
      };

      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send(payload);

      expect(response.status).toBe(201);
      expect(response.body.data.difficulty).toBe("medium");
      expect(response.body.data.questionType).toBe("mixed");
      expect(response.body.data.status).toBe("scheduled");
    });

    it("should trim whitespace from the role", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        role: "   Node.js Developer   ",
      });

      expect(response.status).toBe(201);
      expect(response.body.data.role).toBe("Node.js Developer");
    });

    it("should return 400 when role is missing", async () => {
      const { role, ...payload } = validPayload;

      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send(payload);

      expect(response.status).toBe(400);
    });

    it("should return 400 when role is empty", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        role: "   ",
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when role is shorter than 2 characters", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        role: "A",
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when role exceeds 100 characters", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        role: "A".repeat(101),
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when experienceLevel is missing", async () => {
      const { experienceLevel, ...payload } = validPayload;

      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send(payload);

      expect(response.status).toBe(400);
    });

    it("should return 400 for an invalid experienceLevel", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        experienceLevel: "expert",
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 for an invalid difficulty", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        difficulty: "very-hard",
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 for an invalid questionType", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        questionType: "coding",
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when totalQuestions is missing", async () => {
      const { totalQuestions, ...payload } = validPayload;

      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send(payload);

      expect(response.status).toBe(400);
    });

    it("should return 400 when totalQuestions is less than 3", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        totalQuestions: 2,
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when totalQuestions exceeds 20", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        totalQuestions: 21,
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when totalQuestions is not an integer", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        totalQuestions: 5.5,
      });

      expect(response.status).toBe(400);
    });

    it("should return 400 when totalQuestions is not a number", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL
      ).send({
        ...validPayload,
        totalQuestions: "ten",
      });

      expect(response.status).toBe(400);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .send(validPayload);

      expect(response.status).toBe(401);
    });

    it("should return 403 when a recruiter tries to create a mock interview", async () => {
      const response = await authenticatedRequest(
        "post",
        BASE_URL,
        recruiterToken
      ).send(validPayload);

      expect(response.status).toBe(403);
    });
  });

  // ==================================================
  // 2. GET MY MOCK INTERVIEWS
  // GET /api/mock-interviews
  // ==================================================

  describe("GET /api/mock-interviews", () => {
    it("should retrieve all mock interviews belonging to the logged-in candidate", async () => {
      await createSession(candidate._id);
      await createSession(candidate._id, {
        role: "React Developer",
      });

      await createSession(anotherCandidate._id, {
        role: "Python Developer",
      });

      const response = await authenticatedRequest(
        "get",
        BASE_URL
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interviews fetched successfully"
      );

      expect(response.body.data).toHaveLength(2);

      response.body.data.forEach((session) => {
        expect(session.userId.toString()).toBe(
          candidate._id.toString()
        );
      });
    });

    it("should return an empty array when the candidate has no interviews", async () => {
      const response = await authenticatedRequest(
        "get",
        BASE_URL
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
      expect(response.body.pagination.totalSessions).toBe(0);
    });

    it("should return pagination information", async () => {
      await createSession(candidate._id);
      await createSession(candidate._id);
      await createSession(candidate._id);

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?page=1&limit=2`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);

      expect(response.body.pagination).toMatchObject({
        totalSessions: 3,
        currentPage: 1,
        totalPages: 2,
        pageSize: 2,
      });
    });

    it("should retrieve the second page of results", async () => {
      await createSession(candidate._id, {
        role: "Developer One",
      });

      await createSession(candidate._id, {
        role: "Developer Two",
      });

      await createSession(candidate._id, {
        role: "Developer Three",
      });

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?page=2&limit=2`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.currentPage).toBe(2);
    });

    it("should filter interviews by status", async () => {
      await createSession(candidate._id, {
        status: "scheduled",
      });

      await createSession(candidate._id, {
        status: "completed",
        startedAt: new Date(Date.now() - 120000),
        completedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?status=completed`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe("completed");
    });

    it("should filter interviews by experienceLevel", async () => {
      await createSession(candidate._id, {
        experienceLevel: "fresher",
      });

      await createSession(candidate._id, {
        experienceLevel: "senior",
      });

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?experienceLevel=senior`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].experienceLevel).toBe("senior");
    });

    it("should filter interviews by difficulty", async () => {
      await createSession(candidate._id, {
        difficulty: "easy",
      });

      await createSession(candidate._id, {
        difficulty: "hard",
      });

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?difficulty=hard`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].difficulty).toBe("hard");
    });

    it("should filter interviews by questionType", async () => {
      await createSession(candidate._id, {
        questionType: "technical",
      });

      await createSession(candidate._id, {
        questionType: "behavioral",
      });

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?questionType=behavioral`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].questionType).toBe("behavioral");
    });

    it("should support multiple filters together", async () => {
      await createSession(candidate._id, {
        status: "scheduled",
        difficulty: "hard",
        questionType: "technical",
        experienceLevel: "senior",
      });

      await createSession(candidate._id, {
        status: "scheduled",
        difficulty: "easy",
        questionType: "technical",
        experienceLevel: "senior",
      });

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?status=scheduled&difficulty=hard&questionType=technical&experienceLevel=senior`
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].difficulty).toBe("hard");
    });

    it("should return 400 for an invalid status filter", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?status=invalid`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 for an invalid experienceLevel filter", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?experienceLevel=expert`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 for an invalid difficulty filter", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?difficulty=extreme`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 for an invalid questionType filter", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?questionType=coding`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when page is less than 1", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?page=0`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when limit is less than 1", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?limit=0`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when limit exceeds 50", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}?limit=51`
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const response = await request(app).get(BASE_URL);

      expect(response.status).toBe(401);
    });

    it("should return 403 when a recruiter accesses mock interviews", async () => {
      const response = await authenticatedRequest(
        "get",
        BASE_URL,
        recruiterToken
      );

      expect(response.status).toBe(403);
    });
  });

  // ==================================================
  // 3. GET MOCK INTERVIEW BY ID
  // GET /api/mock-interviews/:sessionId
  // ==================================================

  describe("GET /api/mock-interviews/:sessionId", () => {
    it("should retrieve a mock interview by ID", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interview fetched successfully"
      );

      expect(response.body.data._id).toBe(
        session._id.toString()
      );

      expect(response.body.data.role).toBe("Node.js Developer");
    });

    it("should return 404 when the session does not exist", async () => {
      const sessionId = new mongoose.Types.ObjectId();

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}/${sessionId}`
      );

      expect(response.status).toBe(404);
    });

    it("should return 404 when another candidate tries to access the session", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}/${session._id}`,
        anotherCandidateToken
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for an invalid session ID", async () => {
      const response = await authenticatedRequest(
        "get",
        `${BASE_URL}/invalid-id`
      );

      expect(response.status).toBe(400);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const session = await createSession(candidate._id);

      const response = await request(app).get(
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(401);
    });
  });

  // ==================================================
  // 4. START MOCK INTERVIEW
  // PATCH /api/mock-interviews/:sessionId/start
  // ==================================================

  describe("PATCH /api/mock-interviews/:sessionId/start", () => {
    it("should start a scheduled mock interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/start`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interview started successfully"
      );

      expect(response.body.data.status).toBe("in-progress");
      expect(response.body.data.startedAt).not.toBeNull();

      const updatedSession = await MockInterview.findById(
        session._id
      );

      expect(updatedSession.status).toBe("in-progress");
      expect(updatedSession.startedAt).not.toBeNull();
    });

    it("should return 400 when an interview is already in progress", async () => {
      const session = await createSession(candidate._id, {
        status: "in-progress",
        startedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/start`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when trying to start a completed interview", async () => {
      const session = await createSession(candidate._id, {
        status: "completed",
        startedAt: new Date(Date.now() - 120000),
        completedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/start`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when trying to start a cancelled interview", async () => {
      const session = await createSession(candidate._id, {
        status: "cancelled",
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/start`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when another candidate tries to start the interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/start`,
        anotherCandidateToken
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for an invalid session ID", async () => {
      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/invalid-id/start`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when the session does not exist", async () => {
      const sessionId = new mongoose.Types.ObjectId();

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${sessionId}/start`
      );

      expect(response.status).toBe(404);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const session = await createSession(candidate._id);

      const response = await request(app).patch(
        `${BASE_URL}/${session._id}/start`
      );

      expect(response.status).toBe(401);
    });
  });

  // ==================================================
  // 5. COMPLETE MOCK INTERVIEW
  // PATCH /api/mock-interviews/:sessionId/complete
  // ==================================================

  describe("PATCH /api/mock-interviews/:sessionId/complete", () => {
    it("should complete an in-progress interview", async () => {
      const startedAt = new Date(Date.now() - 120000);

      const session = await createSession(candidate._id, {
        status: "in-progress",
        startedAt,
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/complete`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interview completed successfully"
      );

      expect(response.body.data.status).toBe("completed");
      expect(response.body.data.startedAt).not.toBeNull();
      expect(response.body.data.completedAt).not.toBeNull();

      expect(response.body.data.duration).toBeGreaterThanOrEqual(1);

      const updatedSession = await MockInterview.findById(
        session._id
      );

      expect(updatedSession.status).toBe("completed");
      expect(updatedSession.completedAt).not.toBeNull();
    });

    it("should return 400 when trying to complete a scheduled interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/complete`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when trying to complete an already completed interview", async () => {
      const session = await createSession(candidate._id, {
        status: "completed",
        startedAt: new Date(Date.now() - 120000),
        completedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/complete`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when trying to complete a cancelled interview", async () => {
      const session = await createSession(candidate._id, {
        status: "cancelled",
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/complete`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when another candidate tries to complete the interview", async () => {
      const session = await createSession(candidate._id, {
        status: "in-progress",
        startedAt: new Date(Date.now() - 120000),
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/complete`,
        anotherCandidateToken
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for an invalid session ID", async () => {
      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/invalid-id/complete`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when the session does not exist", async () => {
      const sessionId = new mongoose.Types.ObjectId();

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${sessionId}/complete`
      );

      expect(response.status).toBe(404);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const session = await createSession(candidate._id, {
        status: "in-progress",
        startedAt: new Date(),
      });

      const response = await request(app).patch(
        `${BASE_URL}/${session._id}/complete`
      );

      expect(response.status).toBe(401);
    });
  });

  // ==================================================
  // 6. CANCEL MOCK INTERVIEW
  // PATCH /api/mock-interviews/:sessionId/cancel
  // ==================================================

  describe("PATCH /api/mock-interviews/:sessionId/cancel", () => {
    it("should cancel a scheduled interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/cancel`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interview cancelled successfully"
      );

      expect(response.body.data.status).toBe("cancelled");

      const updatedSession = await MockInterview.findById(
        session._id
      );

      expect(updatedSession.status).toBe("cancelled");
    });

    it("should cancel an in-progress interview", async () => {
      const session = await createSession(candidate._id, {
        status: "in-progress",
        startedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/cancel`
      );

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("cancelled");
    });

    it("should return 400 when trying to cancel a completed interview", async () => {
      const session = await createSession(candidate._id, {
        status: "completed",
        startedAt: new Date(Date.now() - 120000),
        completedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/cancel`
      );

      expect(response.status).toBe(400);
    });

    it("should return 400 when trying to cancel an already cancelled interview", async () => {
      const session = await createSession(candidate._id, {
        status: "cancelled",
      });

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/cancel`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when another candidate tries to cancel the interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${session._id}/cancel`,
        anotherCandidateToken
      );

      expect(response.status).toBe(404);
    });

    it("should return 400 for an invalid session ID", async () => {
      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/invalid-id/cancel`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when the session does not exist", async () => {
      const sessionId = new mongoose.Types.ObjectId();

      const response = await authenticatedRequest(
        "patch",
        `${BASE_URL}/${sessionId}/cancel`
      );

      expect(response.status).toBe(404);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const session = await createSession(candidate._id);

      const response = await request(app).patch(
        `${BASE_URL}/${session._id}/cancel`
      );

      expect(response.status).toBe(401);
    });
  });

  // ==================================================
  // 7. DELETE MOCK INTERVIEW
  // DELETE /api/mock-interviews/:sessionId
  // ==================================================

  describe("DELETE /api/mock-interviews/:sessionId", () => {
    it("should delete a scheduled interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Mock interview session deleted successfully."
      );

      const deletedSession = await MockInterview.findById(
        session._id
      );

      expect(deletedSession).toBeNull();
    });

    it("should delete a cancelled interview", async () => {
      const session = await createSession(candidate._id, {
        status: "cancelled",
      });

      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(200);

      const deletedSession = await MockInterview.findById(
        session._id
      );

      expect(deletedSession).toBeNull();
    });

    it("should return 400 when trying to delete an in-progress interview", async () => {
      const session = await createSession(candidate._id, {
        status: "in-progress",
        startedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(400);

      const existingSession = await MockInterview.findById(
        session._id
      );

      expect(existingSession).not.toBeNull();
    });

    it("should return 400 when trying to delete a completed interview", async () => {
      const session = await createSession(candidate._id, {
        status: "completed",
        startedAt: new Date(Date.now() - 120000),
        completedAt: new Date(),
      });

      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when another candidate tries to delete the interview", async () => {
      const session = await createSession(candidate._id);

      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/${session._id}`,
        anotherCandidateToken
      );

      expect(response.status).toBe(404);

      const existingSession = await MockInterview.findById(
        session._id
      );

      expect(existingSession).not.toBeNull();
    });

    it("should return 400 for an invalid session ID", async () => {
      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/invalid-id`
      );

      expect(response.status).toBe(400);
    });

    it("should return 404 when the session does not exist", async () => {
      const sessionId = new mongoose.Types.ObjectId();

      const response = await authenticatedRequest(
        "delete",
        `${BASE_URL}/${sessionId}`
      );

      expect(response.status).toBe(404);
    });

    it("should return 401 when the user is not authenticated", async () => {
      const session = await createSession(candidate._id);

      const response = await request(app).delete(
        `${BASE_URL}/${session._id}`
      );

      expect(response.status).toBe(401);
    });
  });
});
