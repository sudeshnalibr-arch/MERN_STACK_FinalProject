
const request = require("supertest");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const app = require("../../src/app");

const {
  User,
  CandidateProfile,
} = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

// --------------------------------------------------
// Test helpers
// --------------------------------------------------

let userCounter = 0;

const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  const uniqueEmail =
    `candidate-test-${Date.now()}-${userCounter++}@example.com`;

  return User.create({
    name: "Test Candidate",
    email: uniqueEmail,
    password: hashedPassword,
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

const createTestProfile = async (userId, overrides = {}) => {
  return CandidateProfile.create({
    userId,
    headline: "Node.js Developer",
    summary: "Experienced backend developer",
    skills: ["JavaScript", "Node.js", "Express.js"],
    experienceYears: 2,
    currentLocation: "Kolkata",
    preferredJobRoles: ["Backend Developer"],
    ...overrides,
  });
};

// ==================================================
// CANDIDATES API TESTS
// ==================================================

describe("Candidates API", () => {
  // ------------------------------------------------
  // Authentication and authorization
  // ------------------------------------------------

  describe("Authentication and authorization", () => {
    test("should reject requests without authentication", async () => {
      const response = await request(app)
        .get("/api/candidates/profile/me");

      expect(response.status).toBe(401);
    });

    test("should reject recruiter access to candidate's own profile", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/candidates/profile/me")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(403);
    });

    test("should reject interviewer access to candidate's own profile", async () => {
      const interviewer = await createTestUser({
        role: "interviewer",
      });

      const response = await request(app)
        .get("/api/candidates/profile/me")
        .set(getAuthHeader(interviewer));

      expect(response.status).toBe(403);
    });

    test("should allow recruiter to access candidate listing", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/candidates")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
    });

    test("should allow interviewer to access candidate listing", async () => {
      const interviewer = await createTestUser({
        role: "interviewer",
      });

      const response = await request(app)
        .get("/api/candidates")
        .set(getAuthHeader(interviewer));

      expect(response.status).toBe(200);
    });

    test("should allow admin to access candidate listing", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const response = await request(app)
        .get("/api/candidates")
        .set(getAuthHeader(admin));

      expect(response.status).toBe(200);
    });

    test("should reject candidate access to the complete candidate listing", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/candidates")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(403);
    });
  });

  // ------------------------------------------------
  // POST /api/candidates/profile
  // Create candidate profile
  // ------------------------------------------------

  describe("POST /api/candidates/profile", () => {
    test("should create a candidate profile", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .post("/api/candidates/profile")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);

      expect(response.body.message).toBe(
        "Candidate profile created successfully"
      );

      expect(response.body.data.userId.toString()).toBe(
        candidate._id.toString()
      );

      const savedProfile = await CandidateProfile.findOne({
        userId: candidate._id,
      });

      expect(savedProfile).not.toBeNull();
    });

    test("should reject duplicate candidate profile creation", async () => {
      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .post("/api/candidates/profile")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    test("should reject recruiter profile creation", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .post("/api/candidates/profile")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(403);
    });

    test("should create only one profile for the logged-in candidate", async () => {
      const candidate = await createTestUser();

      await request(app)
        .post("/api/candidates/profile")
        .set(getAuthHeader(candidate));

      const profileCount = await CandidateProfile.countDocuments({
        userId: candidate._id,
      });

      expect(profileCount).toBe(1);
    });
  });

  // ------------------------------------------------
  // GET /api/candidates/profile/me
  // Get own profile
  // ------------------------------------------------

  describe("GET /api/candidates/profile/me", () => {
    test("should return the logged-in candidate's profile", async () => {
      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .get("/api/candidates/profile/me")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.headline).toBe(
        "Node.js Developer"
      );

      expect(response.body.data.skills).toContain("Node.js");

      expect(response.body.data.userId.email).toBe(
        candidate.email
      );
    });

    test("should automatically create an empty profile if one does not exist", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/candidates/profile/me")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.headline).toBe("");
      expect(response.body.data.skills).toEqual([]);

      const savedProfile = await CandidateProfile.findOne({
        userId: candidate._id,
      });

      expect(savedProfile).not.toBeNull();
    });

    test("should return only the logged-in candidate's profile", async () => {
      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      await createTestProfile(candidateOne._id, {
        headline: "Frontend Developer",
      });

      await createTestProfile(candidateTwo._id, {
        headline: "Backend Developer",
      });

      const response = await request(app)
        .get("/api/candidates/profile/me")
        .set(getAuthHeader(candidateOne));

      expect(response.status).toBe(200);

      expect(response.body.data.headline).toBe(
        "Frontend Developer"
      );
    });
  });

  // ------------------------------------------------
  // PATCH /api/candidates/profile/me
  // Update candidate profile
  // ------------------------------------------------

  describe("PATCH /api/candidates/profile/me", () => {
    test("should update candidate headline", async () => {
      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          headline: "Senior Node.js Developer",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.headline).toBe(
        "Senior Node.js Developer"
      );
    });

    test("should update candidate skills", async () => {
      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          skills: ["JavaScript", "React", "MongoDB"],
        });

      expect(response.status).toBe(200);

      expect(response.body.data.skills).toEqual([
        "JavaScript",
        "React",
        "MongoDB",
      ]);
    });

    test("should update multiple profile fields", async () => {
      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          headline: "Full Stack Developer",
          summary: "Full stack JavaScript developer",
          experienceYears: 3,
          currentLocation: "Kolkata",
          preferredJobRoles: [
            "Full Stack Developer",
            "Backend Developer",
          ],
        });

      expect(response.status).toBe(200);

      expect(response.body.data.headline).toBe(
        "Full Stack Developer"
      );

      expect(response.body.data.experienceYears).toBe(3);

      expect(response.body.data.currentLocation).toBe(
        "Kolkata"
      );
    });

    test("should update education details", async () => {
      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          education: [
            {
              degree: "B.Tech",
              institution: "ABC University",
              fieldOfStudy: "Computer Science",
              startYear: 2018,
              endYear: 2022,
            },
          ],
        });

      expect(response.status).toBe(200);

      expect(response.body.data.education).toHaveLength(1);

      expect(response.body.data.education[0].degree).toBe(
        "B.Tech"
      );
    });

    test("should create a profile automatically when updating a missing profile", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          headline: "Backend Developer",
        });

      expect(response.status).toBe(200);

      expect(response.body.data.headline).toBe(
        "Backend Developer"
      );

      const savedProfile = await CandidateProfile.findOne({
        userId: candidate._id,
      });

      expect(savedProfile).not.toBeNull();
    });

    test("should reject an empty update body", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({});

      expect(response.status).toBe(400);
    });

    test("should reject invalid experience years", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          experienceYears: -5,
        });

      expect(response.status).toBe(400);
    });

    test("should reject experience years greater than 60", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          experienceYears: 65,
        });

      expect(response.status).toBe(400);
    });

    test("should reject invalid portfolio URL", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          portfolioUrl: "not-a-valid-url",
        });

      expect(response.status).toBe(400);
    });

    test("should reject an invalid education object", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({
          education: [
            {
              degree: "B.Tech",
            },
          ],
        });

      expect(response.status).toBe(400);
    });

    test("should reject more than 50 skills", async () => {
      const candidate = await createTestUser();

      const skills = Array.from(
        { length: 51 },
        (_, index) => `Skill ${index + 1}`
      );

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(candidate))
        .send({ skills });

      expect(response.status).toBe(400);
    });

    test("should reject recruiter profile update", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .patch("/api/candidates/profile/me")
        .set(getAuthHeader(recruiter))
        .send({
          headline: "Recruiter",
        });

      expect(response.status).toBe(403);
    });
  });

  // ------------------------------------------------
  // GET /api/candidates/:userId
  // Get candidate by user ID
  // ------------------------------------------------

  describe("GET /api/candidates/:userId", () => {
    test("should return a candidate by user ID", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const candidate = await createTestUser();

      await createTestProfile(candidate._id);

      const response = await request(app)
        .get(`/api/candidates/${candidate._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.user.email).toBe(
        candidate.email
      );

      expect(response.body.data.profile.headline).toBe(
        "Node.js Developer"
      );
    });

    test("should return candidate details when profile does not exist", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const candidate = await createTestUser();

      const response = await request(app)
        .get(`/api/candidates/${candidate._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);

      expect(response.body.data.user.email).toBe(
        candidate.email
      );

      expect(response.body.data.profile).toBeNull();
    });

    test("should return 404 for a non-existing candidate", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const nonExistingId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/candidates/${nonExistingId}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(404);
    });

    test("should not return a recruiter as a candidate", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const admin = await createTestUser({
        role: "admin",
      });

      const response = await request(app)
        .get(`/api/candidates/${recruiter._id}`)
        .set(getAuthHeader(admin));

      expect(response.status).toBe(404);
    });

    test("should not return an inactive candidate", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        isActive: false,
      });

      const response = await request(app)
        .get(`/api/candidates/${candidate._id}`)
        .set(getAuthHeader(admin));

      expect(response.status).toBe(404);
    });

    test("should reject an invalid candidate ID", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/candidates/invalid-id")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });

    test("should reject candidate access to another candidate's details", async () => {
      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      const response = await request(app)
        .get(`/api/candidates/${candidateTwo._id}`)
        .set(getAuthHeader(candidateOne));

      expect(response.status).toBe(403);
    });
  });

  // ------------------------------------------------
  // GET /api/candidates
  // Get all candidates
  // ------------------------------------------------

  describe("GET /api/candidates", () => {
    test("should return all active candidates with profiles", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      await createTestProfile(candidateOne._id);
      await createTestProfile(candidateTwo._id);

      const response = await request(app)
        .get("/api/candidates")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.total).toBe(2);
    });

    test("should return an empty array when no candidate profiles exist", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/candidates")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
    });

    test("should filter candidates by skill", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      await createTestProfile(candidateOne._id, {
        skills: ["JavaScript", "Node.js"],
      });

      await createTestProfile(candidateTwo._id, {
        skills: ["Python", "Django"],
      });

      const response = await request(app)
        .get("/api/candidates?skill=node")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].skills).toContain(
        "Node.js"
      );
    });

    test("should filter candidates by location", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      await createTestProfile(candidateOne._id, {
        currentLocation: "Kolkata",
      });

      await createTestProfile(candidateTwo._id, {
        currentLocation: "Bengaluru",
      });

      const response = await request(app)
        .get("/api/candidates?location=kolkata")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].currentLocation).toBe(
        "Kolkata"
      );
    });

    test("should support pagination", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();
      const candidateThree = await createTestUser();

      await createTestProfile(candidateOne._id);
      await createTestProfile(candidateTwo._id);
      await createTestProfile(candidateThree._id);

      const response = await request(app)
        .get("/api/candidates?page=1&limit=2")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.total).toBe(3);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    test("should reject page number less than 1", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/candidates?page=0")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });

    test("should reject limit greater than 100", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/candidates?limit=101")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });
  });
});
