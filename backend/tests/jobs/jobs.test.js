
const request = require("supertest");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const app = require("../../src/app");

const { User, Job, Application } = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

let userCounter = 0;

const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  const user = await User.create({
    name: "Test User",
    email: `job-test-${Date.now()}-${userCounter++}@example.com`,
    password: hashedPassword,
    role: "candidate",
    isActive: true,
    ...overrides,
  });

  return user;
};

const getToken = (user) => generateAccessToken(user);

const getAuthHeader = (user) => ({
  Authorization: `Bearer ${getToken(user)}`,
});

const validJobData = (overrides = {}) => ({
  title: "Node.js Backend Developer",
  company: "Tech Solutions",
  description:
    "We are looking for a Node.js developer to build and maintain backend applications.",
  location: "Kolkata",
  employmentType: "full-time",
  experienceLevel: "junior",
  salary: {
    min: 300000,
    max: 600000,
    currency: "INR",
  },
  skills: ["Node.js", "Express.js", "MongoDB"],
  requirements: ["Knowledge of REST APIs"],
  responsibilities: ["Develop backend APIs"],
  status: "published",
  ...overrides,
});

const createTestJob = async (createdBy, overrides = {}) => {
  return Job.create({
    ...validJobData(),
    ...overrides,
    createdBy: createdBy._id,
  });
};

describe("Jobs API", () => {
  let candidate;
  let recruiter;
  let anotherRecruiter;
  let admin;

  beforeEach(async () => {
    candidate = await createTestUser({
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
  });

  // --------------------------------------------------
  // Authentication
  // --------------------------------------------------

  describe("Authentication", () => {
    test("should reject requests without an access token", async () => {
      const response = await request(app).get("/api/jobs");

      expect(response.status).toBe(401);
    });

    test("should reject requests with an invalid access token", async () => {
      const response = await request(app)
        .get("/api/jobs")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
    });
  });

  // --------------------------------------------------
  // POST /api/jobs
  // --------------------------------------------------

  describe("POST /api/jobs - Create job", () => {
    test("should allow a recruiter to create a job", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(validJobData());

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(
        "Node.js Backend Developer"
      );
      expect(response.body.data.company).toBe("Tech Solutions");
      expect(response.body.data.createdBy.toString()).toBe(
        recruiter._id.toString()
      );

      const savedJob = await Job.findById(response.body.data._id);

      expect(savedJob).not.toBeNull();
      expect(savedJob.createdBy.toString()).toBe(
        recruiter._id.toString()
      );
    });

    test("should allow an admin to create a job", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(admin))
        .send(validJobData());

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    test("should not allow a candidate to create a job", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(candidate))
        .send(validJobData());

      expect(response.status).toBe(403);
    });

    test("should reject a job without a title", async () => {
      const { title, ...jobData } = validJobData();

      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(jobData);

      expect(response.status).toBe(400);
    });

    test("should reject a job with a title shorter than 3 characters", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(validJobData({ title: "JS" }));

      expect(response.status).toBe(400);
    });

    test("should reject a job without a company", async () => {
      const { company, ...jobData } = validJobData();

      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(jobData);

      expect(response.status).toBe(400);
    });

    test("should reject a description shorter than 20 characters", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(validJobData({ description: "Short description" }));

      expect(response.status).toBe(400);
    });

    test("should reject an invalid employment type", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(validJobData({ employmentType: "permanent" }));

      expect(response.status).toBe(400);
    });

    test("should reject an invalid experience level", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(validJobData({ experienceLevel: "expert" }));

      expect(response.status).toBe(400);
    });

    test("should reject a negative minimum salary", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(
          validJobData({
            salary: {
              min: -1000,
              max: 500000,
              currency: "INR",
            },
          })
        );

      expect(response.status).toBe(400);
    });

    test("should reject an invalid job status", async () => {
      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(validJobData({ status: "active" }));

      expect(response.status).toBe(400);
    });

    test("should create a job with the default draft status when status is omitted", async () => {
      const jobData = validJobData();
      delete jobData.status;

      const response = await request(app)
        .post("/api/jobs")
        .set(getAuthHeader(recruiter))
        .send(jobData);

      expect(response.status).toBe(201);
      expect(response.body.data.status).toBe("draft");
    });
  });

  // --------------------------------------------------
  // GET /api/jobs
  // --------------------------------------------------

  describe("GET /api/jobs - Get all jobs", () => {
    test("should allow a candidate to see published jobs", async () => {
      await createTestJob(recruiter, { status: "published" });
      await createTestJob(recruiter, { status: "draft" });
      await createTestJob(recruiter, { status: "closed" });

      const response = await request(app)
        .get("/api/jobs")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe("published");
    });

    test("should allow a recruiter to see published, draft and closed jobs", async () => {
      await createTestJob(recruiter, { status: "published" });
      await createTestJob(recruiter, { status: "draft" });
      await createTestJob(recruiter, { status: "closed" });

      const response = await request(app)
        .get("/api/jobs")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(3);
    });

    test("should return an empty array when no jobs exist", async () => {
      const response = await request(app)
        .get("/api/jobs")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });

    test("should search jobs by title", async () => {
      await createTestJob(recruiter, {
        title: "React Frontend Developer",
      });

      await createTestJob(recruiter, {
        title: "Node.js Backend Developer",
      });

      const response = await request(app)
        .get("/api/jobs?search=React")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toContain("React");
    });

    test("should filter jobs by location", async () => {
      await createTestJob(recruiter, {
        location: "Kolkata",
      });

      await createTestJob(recruiter, {
        location: "Delhi",
      });

      const response = await request(app)
        .get("/api/jobs?location=Kolkata")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].location).toBe("Kolkata");
    });

    test("should filter jobs by employment type", async () => {
      await createTestJob(recruiter, {
        employmentType: "full-time",
      });

      await createTestJob(recruiter, {
        employmentType: "internship",
      });

      const response = await request(app)
        .get("/api/jobs?employmentType=internship")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].employmentType).toBe("internship");
    });

    test("should filter jobs by experience level", async () => {
      await createTestJob(recruiter, {
        experienceLevel: "junior",
      });

      await createTestJob(recruiter, {
        experienceLevel: "senior",
      });

      const response = await request(app)
        .get("/api/jobs?experienceLevel=senior")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].experienceLevel).toBe("senior");
    });

    test("should filter jobs by skills", async () => {
      await createTestJob(recruiter, {
        skills: ["Node.js", "Express.js"],
      });

      await createTestJob(recruiter, {
        skills: ["React", "CSS"],
      });

      const response = await request(app)
        .get("/api/jobs?skills=Node")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].skills).toContain("Node.js");
    });

    test("should support pagination", async () => {
      await Promise.all(
        Array.from({ length: 5 }, (_, index) =>
          createTestJob(recruiter, {
            title: `Test Developer ${index}`,
          })
        )
      );

      const response = await request(app)
        .get("/api/jobs?page=2&limit=2")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.currentPage).toBe(2);
      expect(response.body.pagination.pageSize).toBe(2);
      expect(response.body.pagination.totalJobs).toBe(5);
      expect(response.body.pagination.totalPages).toBe(3);
    });

    test("should reject page number less than 1", async () => {
      const response = await request(app)
        .get("/api/jobs?page=0")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });

    test("should reject limit greater than 50", async () => {
      const response = await request(app)
        .get("/api/jobs?limit=100")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });

    test("should reject an invalid sort order", async () => {
      const response = await request(app)
        .get("/api/jobs?sortOrder=wrong")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });
  });

  // --------------------------------------------------
  // GET /api/jobs/my-jobs
  // --------------------------------------------------

  describe("GET /api/jobs/my-jobs - Get recruiter's jobs", () => {
    test("should return only jobs created by the logged-in recruiter", async () => {
      await createTestJob(recruiter);
      await createTestJob(recruiter);
      await createTestJob(anotherRecruiter);

      const response = await request(app)
        .get("/api/jobs/my-jobs")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);

      response.body.data.forEach((job) => {
        expect(job.createdBy.toString()).toBe(
          recruiter._id.toString()
        );
      });
    });

    test("should allow an admin to access my-jobs", async () => {
      const response = await request(app)
        .get("/api/jobs/my-jobs")
        .set(getAuthHeader(admin));

      expect(response.status).toBe(200);
    });

    test("should not allow a candidate to access my-jobs", async () => {
      const response = await request(app)
        .get("/api/jobs/my-jobs")
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(403);
    });

    test("should support pagination for my-jobs", async () => {
      await Promise.all(
        Array.from({ length: 4 }, (_, index) =>
          createTestJob(recruiter, {
            title: `Recruiter Job ${index}`,
          })
        )
      );

      const response = await request(app)
        .get("/api/jobs/my-jobs?page=2&limit=2")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.currentPage).toBe(2);
      expect(response.body.pagination.pageSize).toBe(2);
    });
  });

  // --------------------------------------------------
  // GET /api/jobs/:jobId
  // --------------------------------------------------

  describe("GET /api/jobs/:jobId - Get job by ID", () => {
    test("should return a published job to a candidate", async () => {
      const job = await createTestJob(recruiter, {
        status: "published",
      });

      const response = await request(app)
        .get(`/api/jobs/${job._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(200);
      expect(response.body.data._id).toBe(job._id.toString());
    });

    test("should not allow a candidate to view a draft job", async () => {
      const job = await createTestJob(recruiter, {
        status: "draft",
      });

      const response = await request(app)
        .get(`/api/jobs/${job._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(404);
    });

    test("should not allow a candidate to view a closed job", async () => {
      const job = await createTestJob(recruiter, {
        status: "closed",
      });

      const response = await request(app)
        .get(`/api/jobs/${job._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(404);
    });

    test("should allow a recruiter to view a draft job", async () => {
      const job = await createTestJob(recruiter, {
        status: "draft",
      });

      const response = await request(app)
        .get(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
    });

    test("should return 404 for a non-existing job", async () => {
      const jobId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/jobs/${jobId}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(404);
    });

    test("should reject an invalid job ID", async () => {
      const response = await request(app)
        .get("/api/jobs/invalid-id")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });
  });

  // --------------------------------------------------
  // PATCH /api/jobs/:jobId
  // --------------------------------------------------

  describe("PATCH /api/jobs/:jobId - Update job", () => {
    test("should allow the job owner to update a job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter))
        .send({
          title: "Senior Node.js Developer",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe(
        "Senior Node.js Developer"
      );
    });

    test("should allow an admin to update another recruiter's job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(admin))
        .send({
          status: "closed",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("closed");
    });

    test("should not allow another recruiter to update the job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(anotherRecruiter))
        .send({
          title: "Unauthorized Update",
        });

      expect(response.status).toBe(403);
    });

    test("should not allow a candidate to update a job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(candidate))
        .send({
          title: "Candidate Update",
        });

      expect(response.status).toBe(403);
    });

    test("should reject an empty update body", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter))
        .send({});

      expect(response.status).toBe(400);
    });

    test("should reject an invalid title", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter))
        .send({
          title: "JS",
        });

      expect(response.status).toBe(400);
    });

    test("should reject a negative salary", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter))
        .send({
          salary: {
            min: -500,
            max: 500000,
            currency: "INR",
          },
        });

      expect(response.status).toBe(400);
    });

    test("should reject minimum salary greater than maximum salary", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .patch(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter))
        .send({
          salary: {
            min: 900000,
            max: 500000,
            currency: "INR",
          },
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        /Minimum salary cannot be greater than maximum salary/i
      );
    });

    test("should return 404 when updating a non-existing job", async () => {
      const jobId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .patch(`/api/jobs/${jobId}`)
        .set(getAuthHeader(recruiter))
        .send({
          title: "Updated Job Title",
        });

      expect(response.status).toBe(404);
    });
  });

  // --------------------------------------------------
  // DELETE /api/jobs/:jobId
  // --------------------------------------------------

  describe("DELETE /api/jobs/:jobId - Delete job", () => {
    test("should allow the job owner to delete a job without applications", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .delete(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(200);
      expect(response.body.message).toBe(
        "Job deleted successfully"
      );

      const deletedJob = await Job.findById(job._id);

      expect(deletedJob).toBeNull();
    });

    test("should allow an admin to delete another recruiter's job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .delete(`/api/jobs/${job._id}`)
        .set(getAuthHeader(admin));

      expect(response.status).toBe(200);
      expect(await Job.findById(job._id)).toBeNull();
    });

    test("should not allow another recruiter to delete the job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .delete(`/api/jobs/${job._id}`)
        .set(getAuthHeader(anotherRecruiter));

      expect(response.status).toBe(403);
      expect(await Job.findById(job._id)).not.toBeNull();
    });

    test("should not allow a candidate to delete a job", async () => {
      const job = await createTestJob(recruiter);

      const response = await request(app)
        .delete(`/api/jobs/${job._id}`)
        .set(getAuthHeader(candidate));

      expect(response.status).toBe(403);
      expect(await Job.findById(job._id)).not.toBeNull();
    });

    test("should return 404 when deleting a non-existing job", async () => {
      const jobId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/jobs/${jobId}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(404);
    });

    test("should reject an invalid job ID", async () => {
      const response = await request(app)
        .delete("/api/jobs/invalid-id")
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(400);
    });

    test("should not delete a job that has applications", async () => {
      const job = await createTestJob(recruiter);

      // Insert directly into the collection so this test does not
      // depend on other required fields in the Application schema.
      await Application.collection.insertOne({
        jobId: job._id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const response = await request(app)
        .delete(`/api/jobs/${job._id}`)
        .set(getAuthHeader(recruiter));

      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(
        /This job has applications/i
      );

      expect(await Job.findById(job._id)).not.toBeNull();
    });
  });
});
