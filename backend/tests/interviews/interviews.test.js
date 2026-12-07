
const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../../src/app");
const {
  User,
  Job,
  Application,
  Interview,
} = require("../../src/models");

const {
  generateAccessToken,
} = require("../../src/services/token.service");

let userCounter = 0;

// --------------------------------------------------
// TEST HELPERS
// --------------------------------------------------

const createTestUser = async (overrides = {}) => {
  userCounter++;

  const password = await bcrypt.hash("Password@123", 10);

  return User.create({
    name: "Test User",
    email: `interview-test-${Date.now()}-${userCounter}@example.com`,
    password,
    role: "candidate",
    isActive: true,
    ...overrides,
  });
};

const getAuthToken = (user) => {
  return generateAccessToken(user);
};

const authenticatedRequest = (method, url, user) => {
  return request(app)
    [method](url)
    .set("Authorization", `Bearer ${getAuthToken(user)}`);
};

const getFutureDate = (minutes = 60) => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

const createTestJob = async (createdBy, overrides = {}) => {
  return Job.create({
    createdBy: createdBy._id,
    title: "Backend Developer",
    company: "TalentAI Technologies",
    description:
      "We are looking for an experienced backend developer.",
    location: "Kolkata",
    employmentType: "full-time",
    experienceLevel: "junior",
    salary: {
      min: 30000,
      max: 50000,
      currency: "INR",
    },
    skills: ["Node.js", "Express", "MongoDB"],
    requirements: ["JavaScript knowledge"],
    responsibilities: ["Develop backend APIs"],
    status: "published",
    ...overrides,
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

const createTestInterview = async (
  {
    application,
    job,
    candidate,
    interviewer,
    creator,
  },
  overrides = {}
) => {
  return Interview.create({
    applicationId: application._id,
    jobId: job._id,
    candidateId: candidate._id,
    interviewerId: interviewer._id,
    createdBy: creator._id,
    title: "Technical Interview",
    interviewType: "technical",
    scheduledAt: getFutureDate(60),
    duration: 30,
    meetingLink: "https://meet.google.com/test-meeting",
    notes: "Please prepare for the technical round.",
    status: "scheduled",
    ...overrides,
  });
};

// --------------------------------------------------
// COMMON TEST DATA
// --------------------------------------------------

let admin;
let recruiter;
let anotherRecruiter;
let candidate;
let anotherCandidate;
let interviewer;
let anotherInterviewer;

let job;
let application;

const createCommonTestData = async () => {
  admin = await createTestUser({
    role: "admin",
    name: "Test Admin",
  });

  recruiter = await createTestUser({
    role: "recruiter",
    name: "Test Recruiter",
  });

  anotherRecruiter = await createTestUser({
    role: "recruiter",
    name: "Another Recruiter",
  });

  candidate = await createTestUser({
    role: "candidate",
    name: "Test Candidate",
  });

  anotherCandidate = await createTestUser({
    role: "candidate",
    name: "Another Candidate",
  });

  interviewer = await createTestUser({
    role: "interviewer",
    name: "Test Interviewer",
  });

  anotherInterviewer = await createTestUser({
    role: "interviewer",
    name: "Another Interviewer",
  });

  job = await createTestJob(recruiter);

  application = await createTestApplication(
    job,
    candidate
  );
};

beforeAll(async () => {
  await User.init();
  await Job.init();
  await Application.init();
  await Interview.init();
});

beforeEach(async () => {
  await createCommonTestData();
});

// --------------------------------------------------
// CREATE INTERVIEW
// --------------------------------------------------

describe("POST /api/interviews", () => {
  const getCreatePayload = () => ({
    applicationId: null,
    interviewerId: null,
    scheduledAt: getFutureDate(120).toISOString(),
    duration: 30,
    interviewType: "technical",
    meetingLink: "https://meet.google.com/test-meeting",
    notes: "Technical discussion",
  });

  test("should create an interview successfully as recruiter", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(201);

    expect(response.body.data).toBeDefined();
    expect(response.body.data.status).toBe("scheduled");
    expect(response.body.data.interviewType).toBe("technical");

    const savedInterview = await Interview.findOne({
      applicationId: application._id,
    });

    expect(savedInterview).not.toBeNull();
    expect(savedInterview.createdBy.toString()).toBe(
      recruiter._id.toString()
    );
  });

  test("should allow admin to create an interview", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      admin
    ).send(payload);

    expect(response.status).toBe(201);
  });

  test("should reject interview creation by candidate", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      candidate
    ).send(payload);

    expect(response.status).toBe(403);
  });

  test("should reject interview creation by interviewer", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      interviewer
    ).send(payload);

    expect(response.status).toBe(403);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .post("/api/interviews")
      .send({});

    expect(response.status).toBe(401);
  });

  test("should return 404 when application does not exist", async () => {
    const payload = getCreatePayload();

    payload.applicationId = new User()._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(404);
  });

  test("should reject scheduling an interview for a rejected application", async () => {
    const rejectedApplication = await createTestApplication(
      job,
      anotherCandidate,
      { status: "rejected" }
    );

    const payload = getCreatePayload();

    payload.applicationId = rejectedApplication._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

  test("should reject scheduling an interview for a withdrawn application", async () => {
    const withdrawnApplication = await createTestApplication(
      job,
      anotherCandidate,
      { status: "withdrawn" }
    );

    const payload = getCreatePayload();

    payload.applicationId = withdrawnApplication._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

  test("should reject recruiter scheduling an interview for another recruiter's job", async () => {
    const otherJob = await createTestJob(anotherRecruiter);

    const otherApplication = await createTestApplication(
      otherJob,
      anotherCandidate
    );

    const payload = getCreatePayload();

    payload.applicationId = otherApplication._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(403);
  });

  test("should allow admin to schedule an interview for another recruiter's job", async () => {
    const otherJob = await createTestJob(anotherRecruiter);

    const otherApplication = await createTestApplication(
      otherJob,
      anotherCandidate
    );

    const payload = getCreatePayload();

    payload.applicationId = otherApplication._id.toString();
    payload.interviewerId = interviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      admin
    ).send(payload);

    expect(response.status).toBe(201);
  });

  test("should return 404 when interviewer does not exist", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = new User()._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(404);
  });

  test("should reject an inactive interviewer", async () => {
    const inactiveInterviewer = await createTestUser({
      role: "interviewer",
      isActive: false,
    });

    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = inactiveInterviewer._id.toString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(404);
  });

  test("should reject a past scheduled date", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();
    payload.scheduledAt = new Date(
      Date.now() - 60 * 60 * 1000
    ).toISOString();

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

  test("should reject duration below 15 minutes", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();
    payload.duration = 10;

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

  test("should reject duration above 240 minutes", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();
    payload.duration = 300;

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

  test("should reject an invalid interview type", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();
    payload.interviewType = "invalid-type";

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

  test("should reject an invalid meeting link", async () => {
    const payload = getCreatePayload();

    payload.applicationId = application._id.toString();
    payload.interviewerId = interviewer._id.toString();
    payload.meetingLink = "not-a-valid-url";

    const response = await authenticatedRequest(
      "post",
      "/api/interviews",
      recruiter
    ).send(payload);

    expect(response.status).toBe(400);
  });

 test("should reject a scheduling conflict for the same candidate", async () => {
  // First interview is already scheduled for this candidate.
  const firstInterviewTime = getFutureDate(120);

  await createTestInterview(
    {
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    },
    {
      scheduledAt: firstInterviewTime,
      duration: 30,
    }
  );

  // Create another job for the same candidate.
  // This avoids the unique jobId + candidateId application index.
  const anotherJob = await createTestJob(recruiter, {
    title: "Frontend Developer",
  });

  const anotherApplication = await createTestApplication(
    anotherJob,
    candidate
  );

  const payload = {
    applicationId: anotherApplication._id.toString(),
    interviewerId: anotherInterviewer._id.toString(),
    scheduledAt: new Date(
      firstInterviewTime.getTime() + 10 * 60 * 1000
    ).toISOString(),
    duration: 30,
    interviewType: "technical",
    meetingLink: "https://meet.google.com/test-meeting",
    notes: "Second interview",
  };

  const response = await authenticatedRequest(
    "post",
    "/api/interviews",
    recruiter
  ).send(payload);

  expect(response.status).toBe(409);
});

  test("should reject a scheduling conflict for the same interviewer", async () => {
  // Schedule the first interview at a known time.
  const firstInterviewTime = getFutureDate(120);

  await createTestInterview(
    {
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    },
    {
      scheduledAt: firstInterviewTime,
      duration: 30,
    }
  );

  // Create another application for a different candidate.
  const anotherApplication = await createTestApplication(
    job,
    anotherCandidate
  );

  const payload = {
    applicationId: anotherApplication._id.toString(),

    // Same interviewer as the first interview.
    interviewerId: interviewer._id.toString(),

    // Starts 10 minutes after the first interview.
    scheduledAt: new Date(
      firstInterviewTime.getTime() + 10 * 60 * 1000
    ).toISOString(),

    duration: 30,
    interviewType: "technical",
    meetingLink: "https://meet.google.com/test-meeting",
    notes: "Second interview",
  };

  const response = await authenticatedRequest(
    "post",
    "/api/interviews",
    recruiter
  ).send(payload);

  expect(response.status).toBe(409);
});
});

// --------------------------------------------------
// GET MY INTERVIEWS
// --------------------------------------------------

describe("GET /api/interviews", () => {
  test("should return interviews belonging to the candidate", async () => {
    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      candidate
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toBeDefined();
    expect(response.body.pagination).toBeDefined();
    expect(response.body.data).toHaveLength(1);
  });

  test("should return interviews assigned to the interviewer", async () => {
    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      interviewer
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  test("should return interviews created by the recruiter", async () => {
    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      recruiter
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  test("should allow admin to see all interviews", async () => {
    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      admin
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  test("should not return another candidate's interviews", async () => {
    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      anotherCandidate
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(0);
  });

  test("should filter interviews by status", async () => {
    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      candidate
    ).query({ status: "scheduled" });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].status).toBe("scheduled");
  });

  test("should filter interviews by interview type", async () => {
    await createTestInterview(
      {
        application,
        job,
        candidate,
        interviewer,
        creator: recruiter,
      },
      { interviewType: "technical" }
    );

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      candidate
    ).query({ interviewType: "technical" });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  test("should support pagination", async () => {
    const secondApplication = await createTestApplication(
      job,
      anotherCandidate
    );

    await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });

    await createTestInterview({
      application: secondApplication,
      job,
      candidate: anotherCandidate,
      interviewer,
      creator: recruiter,
    });

    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      recruiter
    ).query({ page: 1, limit: 1 });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.pagination.currentPage).toBe(1);
    expect(response.body.pagination.pageSize).toBe(1);
    expect(response.body.pagination.totalInterviews).toBe(2);
    expect(response.body.pagination.totalPages).toBe(2);
  });

  test("should reject an invalid pagination limit", async () => {
    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      candidate
    ).query({ limit: 100 });

    expect(response.status).toBe(400);
  });

  test("should reject an invalid status filter", async () => {
    const response = await authenticatedRequest(
      "get",
      "/api/interviews",
      candidate
    ).query({ status: "invalid-status" });

    expect(response.status).toBe(400);
  });

  test("should reject unauthenticated requests", async () => {
    const response = await request(app).get("/api/interviews");

    expect(response.status).toBe(401);
  });
});

// --------------------------------------------------
// GET INTERVIEW BY ID
// --------------------------------------------------

describe("GET /api/interviews/:interviewId", () => {
  let interview;

  beforeEach(async () => {
    interview = await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });
  });

  test("should allow candidate to view their interview", async () => {
    const response = await authenticatedRequest(
      "get",
      `/api/interviews/${interview._id}`,
      candidate
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toBeDefined();
  });

  test("should allow assigned interviewer to view the interview", async () => {
    const response = await authenticatedRequest(
      "get",
      `/api/interviews/${interview._id}`,
      interviewer
    );

    expect(response.status).toBe(200);
  });

  test("should allow creator recruiter to view the interview", async () => {
    const response = await authenticatedRequest(
      "get",
      `/api/interviews/${interview._id}`,
      recruiter
    );

    expect(response.status).toBe(200);
  });

  test("should allow admin to view the interview", async () => {
    const response = await authenticatedRequest(
      "get",
      `/api/interviews/${interview._id}`,
      admin
    );

    expect(response.status).toBe(200);
  });

  test("should reject an unrelated user", async () => {
    const response = await authenticatedRequest(
      "get",
      `/api/interviews/${interview._id}`,
      anotherCandidate
    );

    expect(response.status).toBe(403);
  });

  test("should return 404 when interview does not exist", async () => {
    const missingId = new User()._id;

    const response = await authenticatedRequest(
      "get",
      `/api/interviews/${missingId}`,
      candidate
    );

    expect(response.status).toBe(404);
  });

  test("should reject an invalid interview ID", async () => {
    const response = await authenticatedRequest(
      "get",
      "/api/interviews/invalid-id",
      candidate
    );

    expect(response.status).toBe(400);
  });
});

// --------------------------------------------------
// UPDATE INTERVIEW
// --------------------------------------------------

describe("PATCH /api/interviews/:interviewId", () => {
  let interview;

  beforeEach(async () => {
    interview = await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });
  });

  test("should allow creator to update interview notes", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      recruiter
    ).send({
      notes: "Updated interview preparation notes",
    });

    expect(response.status).toBe(200);
    expect(response.body.data.notes).toBe(
      "Updated interview preparation notes"
    );
  });

  test("should allow admin to update an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      admin
    ).send({
      notes: "Updated by admin",
    });

    expect(response.status).toBe(200);
  });

  test("should reject update by an unrelated recruiter", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      anotherRecruiter
    ).send({
      notes: "Unauthorized update",
    });

    expect(response.status).toBe(403);
  });

  test("should reject update by candidate", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      candidate
    ).send({
      notes: "Candidate update",
    });

    expect(response.status).toBe(403);
  });

  test("should reject update by interviewer", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      interviewer
    ).send({
      notes: "Interviewer update",
    });

    expect(response.status).toBe(403);
  });

  test("should allow creator to change the interviewer", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      recruiter
    ).send({
      interviewerId: anotherInterviewer._id.toString(),
    });

    expect(response.status).toBe(200);

    const updatedInterview = await Interview.findById(
      interview._id
    );

    expect(updatedInterview.interviewerId.toString()).toBe(
      anotherInterviewer._id.toString()
    );
  });

  test("should reject assigning an inactive interviewer", async () => {
    const inactiveInterviewer = await createTestUser({
      role: "interviewer",
      isActive: false,
    });

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      recruiter
    ).send({
      interviewerId: inactiveInterviewer._id.toString(),
    });

    expect(response.status).toBe(404);
  });

  test("should reject updating a completed interview", async () => {
    interview.status = "completed";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      recruiter
    ).send({
      notes: "Trying to update completed interview",
    });

    expect(response.status).toBe(409);
  });

  test("should reject updating a cancelled interview", async () => {
    interview.status = "cancelled";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      recruiter
    ).send({
      notes: "Trying to update cancelled interview",
    });

    expect(response.status).toBe(409);
  });

  test("should return 404 for a missing interview", async () => {
    const missingId = new User()._id;

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${missingId}`,
      recruiter
    ).send({
      notes: "Updated notes",
    });

    expect(response.status).toBe(404);
  });

  test("should reject an invalid update payload", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}`,
      recruiter
    ).send({
      duration: 5,
    });

    expect(response.status).toBe(400);
  });
});

// --------------------------------------------------
// CONFIRM INTERVIEW
// --------------------------------------------------

describe("PATCH /api/interviews/:interviewId/confirm", () => {
  let interview;

  beforeEach(async () => {
    interview = await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });
  });

  test("should allow candidate to confirm an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/confirm`,
      candidate
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("confirmed");
  });

  test("should allow interviewer to confirm an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/confirm`,
      interviewer
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("confirmed");
  });

  test("should reject confirmation by an unrelated user", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/confirm`,
      anotherCandidate
    );

    expect(response.status).toBe(403);
  });

  test("should reject confirming an already confirmed interview", async () => {
    interview.status = "confirmed";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/confirm`,
      candidate
    );

    expect(response.status).toBe(400);
  });

  test("should return 404 when interview does not exist", async () => {
    const missingId = new User()._id;

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${missingId}/confirm`,
      candidate
    );

    expect(response.status).toBe(404);
  });
});

// --------------------------------------------------
// CANCEL INTERVIEW
// --------------------------------------------------

describe("PATCH /api/interviews/:interviewId/cancel", () => {
  let interview;

  beforeEach(async () => {
    interview = await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });
  });

  test("should allow creator to cancel an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/cancel`,
      recruiter
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("cancelled");
  });

  test("should allow admin to cancel an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/cancel`,
      admin
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("cancelled");
  });

  test("should reject cancellation by another recruiter", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/cancel`,
      anotherRecruiter
    );

    expect(response.status).toBe(403);
  });

  test("should reject cancellation by candidate", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/cancel`,
      candidate
    );

    expect(response.status).toBe(403);
  });

  test("should reject cancelling a completed interview", async () => {
    interview.status = "completed";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/cancel`,
      recruiter
    );

    expect(response.status).toBe(400);
  });

  test("should reject cancelling an already cancelled interview", async () => {
    interview.status = "cancelled";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/cancel`,
      recruiter
    );

    expect(response.status).toBe(400);
  });
});

// --------------------------------------------------
// COMPLETE INTERVIEW
// --------------------------------------------------

describe("PATCH /api/interviews/:interviewId/complete", () => {
  let interview;

  beforeEach(async () => {
    interview = await createTestInterview({
      application,
      job,
      candidate,
      interviewer,
      creator: recruiter,
    });
  });

  test("should allow assigned interviewer to complete an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      interviewer
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("completed");
  });

  test("should allow interview creator to complete an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      recruiter
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("completed");
  });

  test("should allow admin to complete an interview", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      admin
    );

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("completed");
  });

  test("should reject completion by candidate", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      candidate
    );

    expect(response.status).toBe(403);
  });

  test("should reject completion by unrelated recruiter", async () => {
    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      anotherRecruiter
    );

    expect(response.status).toBe(403);
  });

  test("should reject completing a cancelled interview", async () => {
    interview.status = "cancelled";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      interviewer
    );

    expect(response.status).toBe(400);
  });

  test("should reject completing an already completed interview", async () => {
    interview.status = "completed";
    await interview.save();

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${interview._id}/complete`,
      interviewer
    );

    expect(response.status).toBe(409);
  });

  test("should return 404 when interview does not exist", async () => {
    const missingId = new User()._id;

    const response = await authenticatedRequest(
      "patch",
      `/api/interviews/${missingId}/complete`,
      interviewer
    );

    expect(response.status).toBe(404);
  });
});
