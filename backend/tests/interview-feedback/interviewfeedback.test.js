const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../../src/app");
const {
  User,
  Interview,
  InterviewFeedback,
} = require("../../src/models");

const { generateAccessToken } = require("../../src/services/token.service");

describe("Interview feedback API", () => {
  const API = "/api/interview-feedback";

  let candidate;
  let interviewer;
  let secondInterviewer;
  let creator;
  let admin;
  let recruiter;
  let outsider;

  let candidateToken;
  let interviewerToken;
  let secondInterviewerToken;
  let creatorToken;
  let adminToken;
  let recruiterToken;
  let outsiderToken;

  let interview;

  // Valid feedback data used by multiple tests
  const feedbackPayload = () => ({
    technicalScore: 8,
    communicationScore: 9,
    problemSolvingScore: 8,
    overallScore: 8.5,
    strengths: [
      "Strong Node.js fundamentals",
      "Explains solutions clearly",
    ],
    weaknesses: [
      "Could improve system design knowledge",
    ],
    comments: "Good overall performance.",
    recommendation: "hire",
  });

  // Helper to add authentication token
  const auth = (token) => ({
    Authorization: `Bearer ${token}`,
  });

  // Create a test user
  async function makeUser(role, label = role) {
    const unique = `${label}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

    return User.create({
      name: `Test ${label}`,
      firstName: "Test",
      lastName: label,
      email: `${unique}@example.com`,
      password: "TestPassword@123",
      role,
    });
  }

  // Create a test interview
  async function makeInterview(status = "completed") {
    return Interview.create({
      // MongoDB does not require referenced documents
      // to exist when storing ObjectId references.
      applicationId: new mongoose.Types.ObjectId(),

      candidateId: candidate._id,
      interviewerId: interviewer._id,
      createdBy: creator._id,

      jobId: new mongoose.Types.ObjectId(),

      title: "Node.js Developer Interview",
      interviewType: "technical",

      scheduledAt: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),

      duration: 60,
      status,

      completedAt:
        status === "completed" ? new Date() : undefined,
    });
  }

  // Create feedback directly in the database
  async function makeFeedback() {
    return InterviewFeedback.create({
      interviewId: interview._id,
      candidateId: candidate._id,
      reviewerId: interviewer._id,
      ...feedbackPayload(),
    });
  }

  // Create users and interview before every test
  beforeEach(async () => {
    candidate = await makeUser("candidate");

    interviewer = await makeUser("interviewer");

    secondInterviewer = await makeUser(
      "interviewer",
      "second-interviewer"
    );

    creator = await makeUser("recruiter", "creator");

    admin = await makeUser("admin");

    recruiter = await makeUser("recruiter");

    outsider = await makeUser("candidate", "outsider");

    // Generate JWT tokens
    candidateToken = generateAccessToken(candidate);

    interviewerToken = generateAccessToken(interviewer);

    secondInterviewerToken =
      generateAccessToken(secondInterviewer);

    creatorToken = generateAccessToken(creator);

    adminToken = generateAccessToken(admin);

    recruiterToken = generateAccessToken(recruiter);

    outsiderToken = generateAccessToken(outsider);

    // Create completed interview
    interview = await makeInterview();
  });

  // ==========================================
  // POST /interviews/:interviewId
  // ==========================================

  describe("POST /interviews/:interviewId", () => {
    it("creates feedback for a completed interview", async () => {
      const response = await request(app)
        .post(`${API}/interviews/${interview._id}`)
        .set(auth(interviewerToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(201);

      expect(response.body.success).toBe(true);

      expect(response.body.data).toBeDefined();

      // Verify feedback was saved in database
      const savedFeedback =
        await InterviewFeedback.findOne({
          interviewId: interview._id,
        });

      expect(savedFeedback).not.toBeNull();

      expect(
        savedFeedback.reviewerId.toString()
      ).toBe(interviewer._id.toString());

      expect(savedFeedback.technicalScore).toBe(8);
    });

    it("allows an admin to create feedback", async () => {
      const response = await request(app)
        .post(`${API}/interviews/${interview._id}`)
        .set(auth(adminToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(201);
    });

    it("requires authentication", async () => {
      const response = await request(app)
        .post(`${API}/interviews/${interview._id}`)
        .send(feedbackPayload());

      expect(response.statusCode).toBe(401);
    });

    it.each([
      ["candidate", () => candidateToken],
      ["recruiter", () => recruiterToken],
    ])(
      "does not allow a %s to create feedback",
      async (_role, tokenFn) => {
        const response = await request(app)
          .post(`${API}/interviews/${interview._id}`)
          .set(auth(tokenFn()))
          .send(feedbackPayload());

        expect(response.statusCode).toBe(403);
      }
    );

    it("does not allow an interviewer not assigned to the interview", async () => {
      const response = await request(app)
        .post(`${API}/interviews/${interview._id}`)
        .set(auth(secondInterviewerToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(403);
    });

    it("returns 404 for a missing interview", async () => {
      const missingInterviewId =
        new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(
          `${API}/interviews/${missingInterviewId}`
        )
        .set(auth(interviewerToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(404);
    });

    it("rejects feedback when the interview is not completed", async () => {
      const scheduledInterview =
        await makeInterview("scheduled");

      const response = await request(app)
        .post(
          `${API}/interviews/${scheduledInterview._id}`
        )
        .set(auth(interviewerToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(400);
    });

    it("prevents duplicate feedback for an interview", async () => {
      await makeFeedback();

      const response = await request(app)
        .post(`${API}/interviews/${interview._id}`)
        .set(auth(interviewerToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(409);
    });

    it.each([
      {
        ...feedbackPayload(),
        technicalScore: 11,
      },
      {
        ...feedbackPayload(),
        overallScore: -1,
      },
      {
        ...feedbackPayload(),
        recommendation: "no-hire",
      },
      {
        ...feedbackPayload(),
        strengths: [],
      },
    ])(
      "rejects invalid feedback data",
      async (payload) => {
        const response = await request(app)
          .post(`${API}/interviews/${interview._id}`)
          .set(auth(interviewerToken))
          .send(payload);

        expect(response.statusCode).toBe(400);
      }
    );

    it("rejects an invalid interview ID", async () => {
      const response = await request(app)
        .post(`${API}/interviews/not-an-object-id`)
        .set(auth(interviewerToken))
        .send(feedbackPayload());

      expect(response.statusCode).toBe(400);
    });
  });

  // ==========================================
  // GET /interviews/:interviewId
  // ==========================================

  describe("GET /interviews/:interviewId", () => {
    beforeEach(async () => {
      await makeFeedback();
    });

    it.each([
      ["candidate", () => candidateToken],
      ["assigned interviewer", () => interviewerToken],
      ["interview creator", () => creatorToken],
      ["admin", () => adminToken],
    ])(
      "allows the %s to view feedback",
      async (_role, tokenFn) => {
        const response = await request(app)
          .get(`${API}/interviews/${interview._id}`)
          .set(auth(tokenFn()));

        expect(response.statusCode).toBe(200);

        expect(response.body.success).toBe(true);
      }
    );

    it("denies access to an unrelated user", async () => {
      const response = await request(app)
        .get(`${API}/interviews/${interview._id}`)
        .set(auth(outsiderToken));

      expect(response.statusCode).toBe(403);
    });

    it("returns 404 when the interview has no feedback", async () => {
      const anotherInterview = await makeInterview();

      const response = await request(app)
        .get(
          `${API}/interviews/${anotherInterview._id}`
        )
        .set(auth(interviewerToken));

      expect(response.statusCode).toBe(404);
    });

    it("returns 404 for a missing interview", async () => {
      const response = await request(app)
        .get(
          `${API}/interviews/${new mongoose.Types.ObjectId()}`
        )
        .set(auth(candidateToken));

      expect(response.statusCode).toBe(404);
    });
  });

  // ==========================================
  // GET /:feedbackId
  // ==========================================

  describe("GET /:feedbackId", () => {
    let feedback;

    beforeEach(async () => {
      feedback = await makeFeedback();
    });

    it("returns feedback by ID to the reviewer", async () => {
      const response = await request(app)
        .get(`${API}/${feedback._id}`)
        .set(auth(interviewerToken));

      expect(response.statusCode).toBe(200);

      expect(response.body.success).toBe(true);
    });

    it("returns feedback by ID to the associated candidate", async () => {
      const response = await request(app)
        .get(`${API}/${feedback._id}`)
        .set(auth(candidateToken));

      expect(response.statusCode).toBe(200);
    });

    it("returns 404 when feedback does not exist", async () => {
      const response = await request(app)
        .get(
          `${API}/${new mongoose.Types.ObjectId()}`
        )
        .set(auth(interviewerToken));

      expect(response.statusCode).toBe(404);
    });

    it("returns 400 for an invalid feedback ID", async () => {
      const response = await request(app)
        .get(`${API}/invalid-id`)
        .set(auth(interviewerToken));

      expect(response.statusCode).toBe(400);
    });

    it("denies access to an unrelated user", async () => {
      const response = await request(app)
        .get(`${API}/${feedback._id}`)
        .set(auth(outsiderToken));

      expect(response.statusCode).toBe(403);
    });
  });

  // ==========================================
  // PATCH /:feedbackId
  // ==========================================

  describe("PATCH /:feedbackId", () => {
    let feedback;

    beforeEach(async () => {
      feedback = await makeFeedback();
    });

    it("allows the reviewer to update feedback", async () => {
      const response = await request(app)
        .patch(`${API}/${feedback._id}`)
        .set(auth(interviewerToken))
        .send({
          technicalScore: 9,
          comments: "Updated after review.",
          recommendation: "strong-hire",
        });

      expect(response.statusCode).toBe(200);

      expect(response.body.data.technicalScore).toBe(9);

      // Verify database update
      const updatedFeedback =
        await InterviewFeedback.findById(feedback._id);

      expect(updatedFeedback.comments).toBe(
        "Updated after review."
      );
    });

    it("allows an admin to update feedback", async () => {
      const response = await request(app)
        .patch(`${API}/${feedback._id}`)
        .set(auth(adminToken))
        .send({
          overallScore: 9,
        });

      expect(response.statusCode).toBe(200);

      expect(response.body.data.overallScore).toBe(9);
    });

    it("does not allow a candidate to update feedback", async () => {
      const response = await request(app)
        .patch(`${API}/${feedback._id}`)
        .set(auth(candidateToken))
        .send({
          comments: "Unauthorized update",
        });

      expect(response.statusCode).toBe(403);
    });

    it("does not allow a different interviewer to update feedback", async () => {
      const response = await request(app)
        .patch(`${API}/${feedback._id}`)
        .set(auth(secondInterviewerToken))
        .send({
          comments: "Unauthorized update",
        });

      expect(response.statusCode).toBe(403);
    });

    it("returns 404 when feedback does not exist", async () => {
      const response = await request(app)
        .patch(
          `${API}/${new mongoose.Types.ObjectId()}`
        )
        .set(auth(interviewerToken))
        .send({
          comments: "Update missing feedback",
        });

      expect(response.statusCode).toBe(404);
    });

    it.each([
      {
        technicalScore: 12,
      },
      {},
    ])(
      "rejects invalid update data",
      async (payload) => {
        const response = await request(app)
          .patch(`${API}/${feedback._id}`)
          .set(auth(interviewerToken))
          .send(payload);

        expect(response.statusCode).toBe(400);
      }
    );

    it("returns 400 for an invalid feedback ID", async () => {
      const response = await request(app)
        .patch(`${API}/invalid-id`)
        .set(auth(interviewerToken))
        .send({
          comments: "Update attempt",
        });

      expect(response.statusCode).toBe(400);
    });

    it("requires authentication", async () => {
      const response = await request(app)
        .patch(`${API}/${feedback._id}`)
        .send({
          comments: "Unauthenticated update",
        });

      expect(response.statusCode).toBe(401);
    });
  });
});