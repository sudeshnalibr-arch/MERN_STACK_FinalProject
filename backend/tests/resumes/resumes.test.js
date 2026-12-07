
const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../../src/app");

const { User, Resume, CandidateProfile } = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

// Mock Cloudinary operations
jest.mock("../../src/services/fileUpload.service", () => ({
  uploadResume: jest.fn(),
  deleteFile: jest.fn(),
}));

// Mock resume parsing
jest.mock("../../src/modules/resumes/resume.parser", () => ({
  parseResume: jest.fn(),
}));

const {
  uploadResume,
  deleteFile,
} = require("../../src/services/fileUpload.service");

const { parseResume } = require("../../src/modules/resumes/resume.parser");

// --------------------------------------------------
// Test helpers
// --------------------------------------------------

let userCounter = 0;

const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  const uniqueEmail =
    `resume-user-${Date.now()}-${userCounter++}@example.com`;

  return User.create({
    name: "Resume Test User",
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

const createTestResume = async (userId, overrides = {}) => {
  return Resume.create({
    userId,
    fileName: "developer-resume.pdf",
    fileUrl: "https://example.com/resume.pdf",
    publicId: "resumes/test-resume",
    fileType: "pdf",
    fileSize: 1024,
    extractedText: "Experienced JavaScript and Node.js developer",
    skills: ["javascript", "node.js", "express.js"],
    ...overrides,
  });
};

// --------------------------------------------------
// Mock default responses
// --------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks();

  uploadResume.mockResolvedValue({
    publicId: "resumes/test-resume",
    url: "https://example.com/resume.pdf",
    format: "pdf",
    size: 1024,
  });

  deleteFile.mockResolvedValue(true);

  parseResume.mockResolvedValue({
    extractedText: "Experienced JavaScript and Node.js developer",
    skills: ["javascript", "node.js"],
    parsedAt: new Date(),
  });
});

// ==================================================
// RESUME API TESTS
// ==================================================

describe("Resume API", () => {
  // ------------------------------------------------
  // Authentication and authorization
  // ------------------------------------------------

  describe("Authentication and authorization", () => {
    test("should reject requests without authentication", async () => {
      const response = await request(app).get("/api/resumes");

      expect(response.status).toBe(401);
    });

    test("should reject recruiter access", async () => {
      const recruiter = await createTestUser({
        role: "recruiter",
      });

      const response = await request(app)
        .get("/api/resumes")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(403);
    });

    test("should allow candidate access", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/resumes")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
    });
  });

  // ------------------------------------------------
  // POST /api/resumes
  // Upload resume
  // ------------------------------------------------

  describe("POST /api/resumes", () => {
    test("should upload and save a PDF resume", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate))
        .attach("resume", Buffer.from("Mock PDF content"), {
          filename: "developer.pdf",
          contentType: "application/pdf",
        });

      expect(response.status).toBe(201);

      expect(response.body.success).toBe(true);

      expect(response.body.data.fileName).toBe("developer.pdf");
      expect(response.body.data.fileType).toBe("pdf");
      expect(response.body.data.skills).toEqual([
        "javascript",
        "node.js",
      ]);

      expect(uploadResume).toHaveBeenCalledTimes(1);
      expect(parseResume).toHaveBeenCalledTimes(1);

      const savedResume = await Resume.findOne({
        userId: candidate._id,
      });

      expect(savedResume).not.toBeNull();
      expect(savedResume.fileType).toBe("pdf");

      const candidateProfile = await CandidateProfile.findOne({
        userId: candidate._id,
      });

      expect(candidateProfile).not.toBeNull();
      expect(candidateProfile.skills).toContain("javascript");
    });

    test("should upload a DOCX resume", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate))
        .attach("resume", Buffer.from("Mock DOCX content"), {
          filename: "developer.docx",
          contentType:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });

      expect(response.status).toBe(201);
      expect(response.body.data.fileType).toBe("docx");
    });

    test("should reject upload without a file", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);

      expect(uploadResume).not.toHaveBeenCalled();
    });

    test("should reject unsupported file formats", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate))
        .attach("resume", Buffer.from("Mock TXT content"), {
          filename: "developer.txt",
          contentType: "text/plain",
        });

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(uploadResume).not.toHaveBeenCalled();
    });

    test("should reject files larger than 5 MB", async () => {
      const candidate = await createTestUser();

      const largeFile = Buffer.alloc(5 * 1024 * 1024 + 1);

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate))
        .attach("resume", largeFile, {
          filename: "large-resume.pdf",
          contentType: "application/pdf",
        });

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(uploadResume).not.toHaveBeenCalled();
    });

    test("should clean up Cloudinary file if parsing fails", async () => {
      const candidate = await createTestUser();

      parseResume.mockRejectedValue(
        new Error("Resume parsing failed")
      );

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate))
        .attach("resume", Buffer.from("Mock PDF content"), {
          filename: "developer.pdf",
          contentType: "application/pdf",
        });

      expect(response.status).toBe(500);

      expect(uploadResume).toHaveBeenCalledTimes(1);
      expect(deleteFile).toHaveBeenCalledWith(
        "resumes/test-resume",
        "raw"
      );

      expect(await Resume.countDocuments()).toBe(0);
    });

    test("should handle Cloudinary upload failure", async () => {
      const candidate = await createTestUser();

      uploadResume.mockRejectedValue(
        new Error("Cloudinary upload failed")
      );

      const response = await request(app)
        .post("/api/resumes")
        .set(getAuthHeader(candidate))
        .attach("resume", Buffer.from("Mock PDF content"), {
          filename: "developer.pdf",
          contentType: "application/pdf",
        });

      expect(response.status).toBe(500);
      expect(await Resume.countDocuments()).toBe(0);
      expect(parseResume).not.toHaveBeenCalled();
    });
  });

  // ------------------------------------------------
  // GET /api/resumes
  // Get candidate resumes
  // ------------------------------------------------

  describe("GET /api/resumes", () => {
    test("should return all resumes belonging to the candidate", async () => {
      const candidate = await createTestUser();

      await createTestResume(candidate._id, {
        fileName: "resume-one.pdf",
      });

      await createTestResume(candidate._id, {
        fileName: "resume-two.pdf",
      });

      const response = await request(app)
        .get("/api/resumes")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data).toHaveLength(2);

      expect(response.body.pagination.total).toBe(2);

      // Extracted text should not be included in the list.
      expect(response.body.data[0]).not.toHaveProperty(
        "extractedText"
      );
    });

    test("should return only resumes belonging to the logged-in candidate", async () => {
      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      await createTestResume(candidateOne._id);
      await createTestResume(candidateTwo._id);

      const response = await request(app)
        .get("/api/resumes")
        .set(getAuthHeader(candidateOne));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination.total).toBe(1);
    });

    test("should return an empty array when candidate has no resumes", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/resumes")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
    });

    test("should support pagination", async () => {
      const candidate = await createTestUser();

      await createTestResume(candidate._id, {
        fileName: "resume-one.pdf",
      });

      await createTestResume(candidate._id, {
        fileName: "resume-two.pdf",
      });

      await createTestResume(candidate._id, {
        fileName: "resume-three.pdf",
      });

      const response = await request(app)
        .get("/api/resumes?page=1&limit=2")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);

      expect(response.body.pagination.total).toBe(3);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.totalPages).toBe(2);
    });

    test("should reject invalid pagination values", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/resumes?page=0&limit=100")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
    });
  });

  // ------------------------------------------------
  // GET /api/resumes/:resumeId
  // Get resume details
  // ------------------------------------------------

  describe("GET /api/resumes/:resumeId", () => {
    test("should return resume details", async () => {
      const candidate = await createTestUser();

      const resume = await createTestResume(candidate._id);

      const response = await request(app)
        .get(`/api/resumes/${resume._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.fileName).toBe(
        "developer-resume.pdf"
      );

      expect(response.body.data.fileType).toBe("pdf");

      // Resume details endpoint excludes extracted text.
      expect(response.body.data).not.toHaveProperty(
        "extractedText"
      );
    });

    test("should return 404 when resume does not exist", async () => {
      const candidate = await createTestUser();

      const nonExistingId = new (require("mongoose").Types.ObjectId)();

      const response = await request(app)
        .get(`/api/resumes/${nonExistingId}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(404);
    });

    test("should not allow candidates to access another candidate's resume", async () => {
      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      const resume = await createTestResume(candidateTwo._id);

      const response = await request(app)
        .get(`/api/resumes/${resume._id}`)
        .set(getAuthHeader(candidateOne));

      expect(response.status).toBe(404);
    });

    test("should reject an invalid resume ID", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/resumes/invalid-id")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
    });
  });

  // ------------------------------------------------
  // GET /api/resumes/:resumeId/text
  // Get extracted resume text
  // ------------------------------------------------

  describe("GET /api/resumes/:resumeId/text", () => {
    test("should return extracted resume text", async () => {
      const candidate = await createTestUser();

      const resume = await createTestResume(candidate._id);

      const response = await request(app)
        .get(`/api/resumes/${resume._id}/text`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(response.body.data.extractedText).toBe(
        "Experienced JavaScript and Node.js developer"
      );

      expect(response.body.data.skills).toContain("javascript");
    });

    test("should return 404 for another candidate's resume text", async () => {
      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      const resume = await createTestResume(candidateTwo._id);

      const response = await request(app)
        .get(`/api/resumes/${resume._id}/text`)
        .set(getAuthHeader(candidateOne));

      expect(response.status).toBe(404);
    });

    test("should reject an invalid resume ID", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .get("/api/resumes/invalid-id/text")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
    });
  });

  // ------------------------------------------------
  // DELETE /api/resumes/:resumeId
  // Delete resume
  // ------------------------------------------------

  describe("DELETE /api/resumes/:resumeId", () => {
    test("should delete a candidate's resume", async () => {
      const candidate = await createTestUser();

      const resume = await createTestResume(candidate._id);

      const response = await request(app)
        .delete(`/api/resumes/${resume._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      expect(deleteFile).toHaveBeenCalledWith(
        "resumes/test-resume",
        "raw"
      );

      const deletedResume = await Resume.findById(resume._id);

      expect(deletedResume).toBeNull();
    });

    test("should return 404 when deleting another candidate's resume", async () => {
      const candidateOne = await createTestUser();
      const candidateTwo = await createTestUser();

      const resume = await createTestResume(candidateTwo._id);

      const response = await request(app)
        .delete(`/api/resumes/${resume._id}`)
        .set(getAuthHeader(candidateOne));

      expect(response.status).toBe(404);
      expect(deleteFile).not.toHaveBeenCalled();

      expect(await Resume.findById(resume._id)).not.toBeNull();
    });

    test("should return 404 when resume does not exist", async () => {
      const candidate = await createTestUser();

      const nonExistingId = new (require("mongoose").Types.ObjectId)();

      const response = await request(app)
        .delete(`/api/resumes/${nonExistingId}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(404);
    });

    test("should retain the database record if Cloudinary deletion fails", async () => {
      const candidate = await createTestUser();

      const resume = await createTestResume(candidate._id);

      deleteFile.mockRejectedValue(
        new Error("Cloudinary deletion failed")
      );

      const response = await request(app)
        .delete(`/api/resumes/${resume._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(500);

      const existingResume = await Resume.findById(resume._id);

      expect(existingResume).not.toBeNull();
    });

    test("should reject an invalid resume ID", async () => {
      const candidate = await createTestUser();

      const response = await request(app)
        .delete("/api/resumes/invalid-id")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
    });
  });
});
