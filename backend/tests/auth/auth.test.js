
const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../../src/app");
const { User } = require("../../src/models");

const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../src/services/token.service");

// Helper: create a user directly in the test database.
const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  return User.create({
    name: "Test Candidate",
    email: "candidate@example.com",
    password: hashedPassword,
    role: "candidate",
    isActive: true,
    ...overrides,
  });
};

describe("Authentication API", () => {
  // Ensure the unique indexes are initialized before testing.
  beforeAll(async () => {
    await User.init();
  });

  // ------------------------------------------------
  // REGISTER
  // ------------------------------------------------

  describe("POST /api/auth/register", () => {
    test("should register a new candidate successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Candidate",
          email: "newcandidate@example.com",
          password: "Password@123",
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Registration successful");

      expect(response.body.data).toHaveProperty("_id");
      expect(response.body.data.name).toBe("Test Candidate");
      expect(response.body.data.email).toBe("newcandidate@example.com");
      expect(response.body.data.role).toBe("candidate");

      // Password must never be returned.
      expect(response.body.data.password).toBeUndefined();
    });

    test("should register a recruiter using the existing role rules", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Recruiter",
          email: "recruiter@example.com",
          password: "Password@123",
          role: "recruiter",
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.data.role).toBe("recruiter");
    });

    test("should return 409 when email already exists", async () => {
      await createTestUser();

      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Another Candidate",
          email: "candidate@example.com",
          password: "Password@123",
        });

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
    });

    test("should return 400 when required fields are missing", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          email: "missingname@example.com",
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
      expect(response.body.errors).toBeInstanceOf(Array);
    });

    test("should reject an invalid email address", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Candidate",
          email: "invalid-email",
          password: "Password@123",
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject a password shorter than 8 characters", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Candidate",
          email: "shortpassword@example.com",
          password: "12345",
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject an unsupported role", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test Candidate",
          email: "admin@example.com",
          password: "Password@123",
          role: "superadmin",
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  // ------------------------------------------------
  // LOGIN
  // ------------------------------------------------

  describe("POST /api/auth/login", () => {
    test("should login successfully with valid credentials", async () => {
      await createTestUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "candidate@example.com",
          password: "Password@123",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Login successful");

      expect(response.body.data).toHaveProperty("user");
      expect(response.body.data).toHaveProperty("accessToken");

      expect(response.body.data.user.email).toBe(
        "candidate@example.com"
      );

      expect(response.body.data.user.password).toBeUndefined();

      // Both authentication cookies should be sent.
      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.some((cookie) => cookie.startsWith("accessToken=")))
        .toBe(true);
      expect(cookies.some((cookie) => cookie.startsWith("refreshToken=")))
        .toBe(true);
    });

    test("should reject an incorrect password", async () => {
      await createTestUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "candidate@example.com",
          password: "WrongPassword@123",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject an email that does not exist", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "Password@123",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject an inactive user", async () => {
      await createTestUser({
        email: "inactive@example.com",
        isActive: false,
      });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "inactive@example.com",
          password: "Password@123",
        });

      expect(response.statusCode).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  // ------------------------------------------------
  // REFRESH TOKEN
  // ------------------------------------------------

  describe("POST /api/auth/refresh", () => {
    test("should generate new tokens using a valid refresh token", async () => {
      const user = await createTestUser();

      const refreshToken = generateRefreshToken(user);

      // Store the hash, as your auth service expects.
      const crypto = require("crypto");

      user.refreshToken = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");

      await user.save();

      const response = await request(app)
        .post("/api/auth/refresh")
        .send({ refreshToken });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("accessToken");

      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.some((cookie) => cookie.startsWith("accessToken=")))
        .toBe(true);
      expect(cookies.some((cookie) => cookie.startsWith("refreshToken=")))
        .toBe(true);
    });

    test("should reject a missing refresh token", async () => {
      const response = await request(app)
        .post("/api/auth/refresh")
        .send({});

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject an invalid refresh token", async () => {
      const response = await request(app)
        .post("/api/auth/refresh")
        .send({
          refreshToken: "invalid.refresh.token",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject an expired or revoked refresh token", async () => {
      const user = await createTestUser();

      const oldRefreshToken = generateRefreshToken(user);

      const crypto = require("crypto");

      user.refreshToken = crypto
        .createHash("sha256")
        .update("some-different-token")
        .digest("hex");

      await user.save();

      const response = await request(app)
        .post("/api/auth/refresh")
        .send({
          refreshToken: oldRefreshToken,
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // ------------------------------------------------
  // LOGOUT
  // ------------------------------------------------

  describe("POST /api/auth/logout", () => {
    test("should logout an authenticated user", async () => {
      const user = await createTestUser();

      const accessToken = generateAccessToken(user);

      const response = await request(app)
        .post("/api/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Logout successful");

      const updatedUser = await User.findById(user._id).select(
        "+refreshToken"
      );

      expect(updatedUser.refreshToken).toBeUndefined();
    });

    test("should reject logout without authentication", async () => {
      const response = await request(app)
        .post("/api/auth/logout");

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // ------------------------------------------------
  // GET CURRENT USER
  // ------------------------------------------------

  describe("GET /api/auth/me", () => {
    test("should return the authenticated user's details", async () => {
      const user = await createTestUser();

      const accessToken = generateAccessToken(user);

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(
        "candidate@example.com"
      );

      expect(response.body.data.password).toBeUndefined();
      expect(response.body.data.refreshToken).toBeUndefined();
    });

    test("should reject a request without an access token", async () => {
      const response = await request(app)
        .get("/api/auth/me");

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject an invalid access token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid.token.value");

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
