
const request = require("supertest");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const app = require("../../src/app");

const {
  User,
  Job,
  Resume,
  Application,
} = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

let userCounter = 0;

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  return User.create({
    name: "Test User",
    email: `application-test-${Date.now()}-${userCounter++}@example.com`,
    password: hashedPassword,
    role: "candidate",
    isActive: true,
    ...overrides,
  });
};

const getAuthHeader = (user) => ({
  Authorization: `Bearer ${generateAccessToken(user)}`,
});

const createTestJob = async (createdBy, overrides = {}) => {
  return Job.create({
    title: "Node.js Backend Developer",
    company: "Tech Solutions",
    description:
      "We are looking for a Node.js developer to build and maintain backend applications.",
    location: "Kolkata",
    employmentType: "full-time",
    experienceLevel: "junior",
    skills: ["Node.js", "Express.js", "MongoDB"],
    requirements: ["Knowledge of REST APIs"],
    responsibilities: ["Develop backend APIs"],
    salary: {
      min: 300000,
      max: 600000,
      currency: "INR",
    },
    status: "published",
    ...overrides,
    createdBy: createdBy._id,
  });
};

const createTestResume = async (candidate) => {
  return Resume.create({
    userId: candidate._id,
    fileName: "candidate-resume.pdf",
    fileUrl: "https://example.com/resume.pdf",
    publicId: `test-resume-${Date.now()}-${userCounter++}`,
    fileType: "pdf",
    fileSize: 1024,
    extractedText: "Node.js Express MongoDB JavaScript",
    skills: ["Node.js", "Express.js", "MongoDB"],
  });
};

const createTestApplication = async (
  job,
  candidate,
  overrides = {}
) => {
  return Application.create({
    jobId: job._id,
    candidateId: candidate._id,
    status: "applied",
    coverLetter: "I am interested in this position.",
    ...overrides,
  });
};

// --------------------------------------------------
// Main test suite
// --------------------------------------------------

describe("Applications API", () => {
  let candidate;
  let anotherCandidate;
  let recruiter;
  let anotherRecruiter;
  let admin;

  let publishedJob;
  let draftJob;
  let anotherRecruiterJob;

  beforeEach(async () => {
    candidate = await createTestUser({
      role: "candidate",
    });

    anotherCandidate = await createTestUser({
      role: "candidate",
    });

    recruiter = await createTestUser({
      role: "recruiter",
    });

    anotherRecruiter = await createTestUser({
      role: "recruiter",
    });

    admin = await createTestUser({
      role: "admin",
    });

    publishedJob = await createTestJob(recruiter);

    draftJob = await createTestJob(recruiter, {
      title: "Draft Developer Position",
      status: "draft",
    });

    anotherRecruiterJob = await createTestJob(anotherRecruiter, {
      title: "Another Recruiter's Job",
    });
  });

  // --------------------------------------------------
  // Authentication
  // --------------------------------------------------

  describe("Authentication", () => {
    test("should reject requests without an access token", async () => {
      const response = await request(app)
        .get("/api/applications/my-applications");

      expect(response.status).toBe(401);
    });

    test("should reject requests with an invalid token", async () => {
      const response = await request(app)
        .get("/api/applications/my-applications")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
    });
  });

  // --------------------------------------------------
  // POST /api/applications/jobs/:jobId
  // --------------------------------------------------

  describe("POST /api/applications/jobs/:jobId - Apply for a job", () => {
    test("should allow a candidate to apply for a published job", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "I am interested in this Node.js position.",
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);

      const savedApplication = await Application.findOne({
        jobId: publishedJob._id,
        candidateId: candidate._id,
      });

      expect(savedApplication).not.toBeNull();
      expect(savedApplication.status).toBe("applied");
    });

    test("should allow a candidate to apply with their own resume", async () => {
      const resume = await createTestResume(candidate);

      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          resumeId: resume._id.toString(),
          coverLetter: "Please consider my application.",
        });

      expect(response.status).toBe(201);

      const savedApplication = await Application.findOne({
        jobId: publishedJob._id,
        candidateId: candidate._id,
      });

      expect(savedApplication).not.toBeNull();
      expect(savedApplication.resumeId.toString()).toBe(
        resume._id.toString()
      );
    });

    test("should allow an application without a resume when resumeId is optional", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "I would like to apply for this job.",
        });

      expect(response.status).toBe(201);
    });

    test("should reject an application from a recruiter", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(recruiter))
        .send({
          coverLetter: "I want to apply.",
        });

      expect(response.status).toBe(403);
    });

    test("should reject an application from an admin", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(admin))
        .send({
          coverLetter: "I want to apply.",
        });

      expect(response.status).toBe(403);
    });

    test("should reject applying for a draft job", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${draftJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "I want to apply.",
        });

      expect(response.status).toBe(404);
    });

    test("should reject applying for a non-existing job", async () => {
      const jobId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post(`/api/applications/jobs/${jobId}`)
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "I want to apply.",
        });

      expect([400, 404]).toContain(response.status);
    });

    test("should reject an invalid job ID", async () => {
      const response = await request(app)
        .post("/api/applications/jobs/invalid-id")
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "I want to apply.",
        });

      expect(response.status).toBe(400);
    });

    test("should prevent duplicate applications for the same job", async () => {
      await createTestApplication(publishedJob, candidate);

      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "I am applying again.",
        });

      expect(response.status).toBe(409);
    });

    test("should reject a resume belonging to another candidate", async () => {
      const anotherResume = await createTestResume(anotherCandidate);

      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          resumeId: anotherResume._id.toString(),
          coverLetter: "Please consider my application.",
        });

      expect([400, 403, 404]).toContain(response.status);
    });

    test("should reject an invalid resume ID", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          resumeId: "invalid-resume-id",
        });

      expect(response.status).toBe(400);
    });

    test("should reject a cover letter longer than 5000 characters", async () => {
      const response = await request(app)
        .post(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate))
        .send({
          coverLetter: "A".repeat(5001),
        });

      expect(response.status).toBe(400);
    });
  });

  // --------------------------------------------------
  // GET /api/applications/my-applications
  // --------------------------------------------------

  describe("GET /api/applications/my-applications", () => {
    test("should return applications belonging to the logged-in candidate", async () => {
      await createTestApplication(publishedJob, candidate);

      await createTestApplication(anotherRecruiterJob, candidate);

      await createTestApplication(publishedJob, anotherCandidate);

      const response = await request(app)
        .get("/api/applications/my-applications")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
    });

    test("should not return another candidate's applications", async () => {
      await createTestApplication(publishedJob, anotherCandidate);

      const response = await request(app)
        .get("/api/applications/my-applications")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(0);
    });

    test("should reject recruiter access", async () => {
      const response = await request(app)
        .get("/api/applications/my-applications")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(403);
    });

    test("should reject admin access", async () => {
      const response = await request(app)
        .get("/api/applications/my-applications")
        .set(getAuthHeader(admin));

      expect(response.status).toBe(403);
    });

    test("should support pagination", async () => {
      const secondJob = await createTestJob(recruiter, {
        title: "Second Developer Position",
      });

      const thirdJob = await createTestJob(recruiter, {
        title: "Third Developer Position",
      });

      await createTestApplication(publishedJob, candidate);
      await createTestApplication(secondJob, candidate);
      await createTestApplication(thirdJob, candidate);

      const response = await request(app)
        .get("/api/applications/my-applications?page=1&limit=2")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination).toBeDefined();
    });

    test("should reject an invalid page number", async () => {
      const response = await request(app)
        .get("/api/applications/my-applications?page=0")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
    });

    test("should filter applications by status", async () => {
      await createTestApplication(publishedJob, candidate, {
        status: "applied",
      });

      const secondJob = await createTestJob(recruiter, {
        title: "Another Position",
      });

      await createTestApplication(secondJob, candidate, {
        status: "shortlisted",
      });

      const response = await request(app)
        .get("/api/applications/my-applications?status=shortlisted")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe("shortlisted");
    });
  });

  // --------------------------------------------------
  // GET /api/applications/jobs/:jobId
  // --------------------------------------------------

  describe("GET /api/applications/jobs/:jobId - Get job applications", () => {
    test("should allow the job owner to view applications", async () => {
      await createTestApplication(publishedJob, candidate);

      const response = await request(app)
        .get(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
    });

    test("should allow an admin to view job applications", async () => {
      await createTestApplication(publishedJob, candidate);

      const response = await request(app)
        .get(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(admin));

      expect(response.status).toBe(200);
    });

    test("should not allow another recruiter to view applications", async () => {
      const response = await request(app)
        .get(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(anotherRecruiter));

      expect(response.status).toBe(403);
    });

    test("should not allow a candidate to view job applications", async () => {
      const response = await request(app)
        .get(`/api/applications/jobs/${publishedJob._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(403);
    });

    test("should reject an invalid job ID", async () => {
      const response = await request(app)
        .get("/api/applications/jobs/invalid-id")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });
  });

  // --------------------------------------------------
  // GET /api/applications/:applicationId
  // --------------------------------------------------

  describe("GET /api/applications/:applicationId", () => {
    test("should allow a candidate to view their own application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .get(`/api/applications/${application._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data._id).toBe(
        application._id.toString()
      );
    });

    test("should allow the job owner to view an application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .get(`/api/applications/${application._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
    });

    test("should allow an admin to view any application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .get(`/api/applications/${application._id}`)
        .set(getAuthHeader(admin));

      expect(response.status).toBe(200);
    });

    test("should not allow another candidate to view the application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .get(`/api/applications/${application._id}`)
        .set(getAuthHeader(anotherCandidate));

      expect(response.status).toBe(403);
    });

    test("should not allow another recruiter to view the application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .get(`/api/applications/${application._id}`)
        .set(getAuthHeader(anotherRecruiter));

      expect(response.status).toBe(403);
    });

    test("should return 404 for a non-existing application", async () => {
      const applicationId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/applications/${applicationId}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(404);
    });

    test("should reject an invalid application ID", async () => {
      const response = await request(app)
        .get("/api/applications/invalid-id")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(400);
    });
  });

  // --------------------------------------------------
  // PATCH /api/applications/:applicationId/status
  // --------------------------------------------------

  describe("PATCH /api/applications/:applicationId/status", () => {
    test("should allow the job owner to shortlist a candidate", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(recruiter))
        .send({
          status: "shortlisted",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("shortlisted");

      const updatedApplication = await Application.findById(
        application._id
      );

      expect(updatedApplication.status).toBe("shortlisted");
    });

    test("should allow an admin to update application status", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(admin))
        .send({
          status: "reviewing",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("reviewing");
    });

    test("should allow recruiter notes when updating status", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(recruiter))
        .send({
          status: "interview",
          recruiterNotes: "Schedule a technical interview.",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("interview");
    });

    test("should reject a candidate updating application status", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(candidate))
        .send({
          status: "shortlisted",
        });

      expect(response.status).toBe(403);
    });

    test("should reject another recruiter updating application status", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(anotherRecruiter))
        .send({
          status: "rejected",
        });

      expect(response.status).toBe(403);
    });

    test("should reject an invalid application status", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(recruiter))
        .send({
          status: "pending",
        });

      expect(response.status).toBe(400);
    });

    test("should reject an empty status update", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/status`
        )
        .set(getAuthHeader(recruiter))
        .send({});

      expect(response.status).toBe(400);
    });

    test("should return 404 for a non-existing application", async () => {
      const applicationId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(
          `/api/applications/${applicationId}/status`
        )
        .set(getAuthHeader(recruiter))
        .send({
          status: "reviewing",
        });

      expect(response.status).toBe(404);
    });
  });

  // --------------------------------------------------
  // PATCH /api/applications/:applicationId/withdraw
  // --------------------------------------------------

  describe("PATCH /api/applications/:applicationId/withdraw", () => {
    test("should allow a candidate to withdraw their application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/withdraw`
        )
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);

      const updatedApplication = await Application.findById(
        application._id
      );

      expect(updatedApplication.status).toBe("withdrawn");
    });

    test("should not allow another candidate to withdraw the application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/withdraw`
        )
        .set(getAuthHeader(anotherCandidate));

      expect(response.status).toBe(404);
    });

    test("should not allow a recruiter to withdraw an application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/withdraw`
        )
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(403);
    });

    test("should not allow an admin to withdraw an application", async () => {
      const application = await createTestApplication(
        publishedJob,
        candidate
      );

      const response = await request(app)
        .patch(
          `/api/applications/${application._id}/withdraw`
        )
        .set(getAuthHeader(admin));

      expect(response.status).toBe(403);
    });

    test("should return 404 for a non-existing application", async () => {
      const applicationId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(
          `/api/applications/${applicationId}/withdraw`
        )
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(404);
    });
  });
});
