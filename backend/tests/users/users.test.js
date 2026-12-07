
const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../../src/app");
const { User } = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

// Create a test user in MongoDB.
let userCounter = 0;

// Create a test user in MongoDB.
const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  const uniqueEmail = `test-user-${Date.now()}-${userCounter++}@example.com`;

  return User.create({
    name: "Test Candidate",
    email: uniqueEmail,
    password: hashedPassword,
    role: "candidate",
    isActive: true,
    ...overrides,
  });
};

// Generate an access token for a user.
const getAuthToken = (user) => {
  return generateAccessToken(user);
};

// Add the token to the Authorization header.
const authHeader = (user) => ({
  Authorization: `Bearer ${getAuthToken(user)}`,
});

describe("Users API", () => {
  beforeAll(async () => {
    await User.init();
  });

  // ==========================================
  // GET ALL USERS
  // ==========================================

  describe("GET /api/users", () => {
    it("should allow admin to retrieve all users", async () => {
      const admin = await createTestUser({
        name: "Admin User",
        email: "admin@example.com",
        role: "admin",
      });

      await createTestUser({
        email: "candidate1@example.com",
      });

      await createTestUser({
        name: "Recruiter User",
        email: "recruiter@example.com",
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/users")
        .set(authHeader(admin));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.total).toBe(3);
    });

    it("should return pagination information", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      await createTestUser({
        email: "candidate1@example.com",
      });

      await createTestUser({
        email: "candidate2@example.com",
      });

      const response = await request(app)
        .get("/api/users?page=1&limit=2")
        .set(authHeader(admin));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.total).toBe(3);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    it("should filter users by role", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      await createTestUser({
        email: "recruiter@example.com",
        role: "recruiter",
      });

      await createTestUser({
        email: "candidate@example.com",
        role: "candidate",
      });

      const response = await request(app)
        .get("/api/users?role=recruiter")
        .set(authHeader(admin));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].role).toBe("recruiter");
    });

    it("should search users by name or email", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      await createTestUser({
        name: "John Recruiter",
        email: "john@example.com",
        role: "recruiter",
      });

      await createTestUser({
        name: "Mary Candidate",
        email: "mary@example.com",
      });

      const response = await request(app)
        .get("/api/users?search=John")
        .set(authHeader(admin));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name).toBe("John Recruiter");
    });

    it("should reject non-admin users", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/users")
        .set(authHeader(candidate));

      expect(response.status).toBe(403);
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app).get("/api/users");

      expect(response.status).toBe(401);
    });

    it("should reject invalid pagination values", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const response = await request(app)
        .get("/api/users?page=0&limit=200")
        .set(authHeader(admin));

      expect(response.status).toBe(400);
    });

    it("should reject an invalid role filter", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const response = await request(app)
        .get("/api/users?role=unknown")
        .set(authHeader(admin));

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // GET USER BY ID
  // ==========================================

  describe("GET /api/users/:userId", () => {
    it("should allow a user to retrieve their own profile", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get(`/api/users/${candidate._id}`)
        .set(authHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(candidate.email);
    });

    it("should allow admin to retrieve another user's profile", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "another@example.com",
      });

      const response = await request(app)
        .get(`/api/users/${candidate._id}`)
        .set(authHeader(admin));

      expect(response.status).toBe(200);
      expect(response.body.data.email).toBe(candidate.email);
    });

    it("should reject a user trying to view another user's profile", async () => {
      const candidate1 = await createTestUser();

      const candidate2 = await createTestUser({
        email: "another@example.com",
      });

      const response = await request(app)
        .get(`/api/users/${candidate2._id}`)
        .set(authHeader(candidate1));

      expect(response.status).toBe(403);
    });

    it("should return 404 when the user does not exist", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const nonExistingId = "65a123456789012345678901";

      const response = await request(app)
        .get(`/api/users/${nonExistingId}`)
        .set(authHeader(admin));

      expect(response.status).toBe(404);
    });

    it("should reject an invalid user ID", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const response = await request(app)
        .get("/api/users/invalid-id")
        .set(authHeader(admin));

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // UPDATE USER PROFILE
  // ==========================================

  describe("PATCH /api/users/:userId", () => {
    it("should allow a user to update their own profile", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch(`/api/users/${candidate._id}`)
        .set(authHeader(candidate))
        .send({
          name: "Updated Candidate",
          phone: "9876543210",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe("Updated Candidate");
      expect(response.body.data.phone).toBe("9876543210");
    });

    it("should allow admin to update another user's profile", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "another@example.com",
      });

      const response = await request(app)
        .patch(`/api/users/${candidate._id}`)
        .set(authHeader(admin))
        .send({
          name: "Admin Updated Name",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe("Admin Updated Name");
    });

    it("should reject a user trying to update another user's profile", async () => {
      const candidate1 = await createTestUser();

      const candidate2 = await createTestUser({
        email: "another@example.com",
      });

      const response = await request(app)
        .patch(`/api/users/${candidate2._id}`)
        .set(authHeader(candidate1))
        .send({
          name: "Unauthorized Update",
        });

      expect(response.status).toBe(403);
    });

    it("should reject an empty update body", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch(`/api/users/${candidate._id}`)
        .set(authHeader(candidate))
        .send({});

      expect(response.status).toBe(400);
    });

    it("should reject an invalid user ID", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch("/api/users/invalid-id")
        .set(authHeader(candidate))
        .send({
          name: "Updated Name",
        });

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // UPDATE USER STATUS
  // ==========================================

  describe("PATCH /api/users/:userId/status", () => {
    it("should allow admin to deactivate a user", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "candidate@example.com",
      });

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/status`)
        .set(authHeader(admin))
        .send({
          isActive: false,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.isActive).toBe(false);
    });

    it("should allow admin to activate a user", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "candidate@example.com",
        isActive: false,
      });

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/status`)
        .set(authHeader(admin))
        .send({
          isActive: true,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.isActive).toBe(true);
    });

    it("should reject non-admin users", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/status`)
        .set(authHeader(candidate))
        .send({
          isActive: false,
        });

      expect(response.status).toBe(403);
    });

    it("should reject an invalid status value", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "candidate@example.com",
      });

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/status`)
        .set(authHeader(admin))
        .send({
          isActive: "inactive",
        });

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // UPDATE USER ROLE
  // ==========================================

  describe("PATCH /api/users/:userId/role", () => {
    it("should allow admin to change a user's role", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "candidate@example.com",
      });

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/role`)
        .set(authHeader(admin))
        .send({
          role: "recruiter",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.role).toBe("recruiter");
    });

    it("should reject non-admin users", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/role`)
        .set(authHeader(candidate))
        .send({
          role: "admin",
        });

      expect(response.status).toBe(403);
    });

    it("should reject an invalid role", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "candidate@example.com",
      });

      const response = await request(app)
        .patch(`/api/users/${candidate._id}/role`)
        .set(authHeader(admin))
        .send({
          role: "superadmin",
        });

      expect(response.status).toBe(400);
    });
  });

  // ==========================================
  // DELETE USER
  // ==========================================

  describe("DELETE /api/users/:userId", () => {
    it("should allow admin to delete a user", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const candidate = await createTestUser({
        email: "candidate@example.com",
      });

      const response = await request(app)
        .delete(`/api/users/${candidate._id}`)
        .set(authHeader(admin));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedUser = await User.findById(candidate._id);

      expect(deletedUser).toBeNull();
    });

    it("should reject non-admin users", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .delete(`/api/users/${candidate._id}`)
        .set(authHeader(candidate));

      expect(response.status).toBe(403);
    });

    it("should return 404 when deleting a non-existing user", async () => {
      const admin = await createTestUser({
        role: "admin",
      });

      const nonExistingId = "65a123456789012345678901";

      const response = await request(app)
        .delete(`/api/users/${nonExistingId}`)
        .set(authHeader(admin));

      expect(response.status).toBe(404);
    });
  });
});
