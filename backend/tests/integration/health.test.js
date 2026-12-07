
const request = require("supertest");

const app = require("../../src/app");

describe("Health Check API", () => {
  test("GET /api/health should return 200", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.statusCode).toBe(200);

    expect(response.body.success).toBe(true);

    expect(response.body.message).toBe(
      "AI Interview Platform API is running."
    );

    expect(response.body.timestamp).toBeDefined();
  });

  test("should return 404 for an undefined route", async () => {
    const response = await request(app)
      .get("/api/invalid-route");

    expect(response.statusCode).toBe(404);
  });
});
