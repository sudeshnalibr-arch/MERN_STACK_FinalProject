
const { Job, Application } = require("../../models");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Create a new job
const createJob = async (jobData, userId) => {
  const job = await Job.create({
    ...jobData,
    createdBy: userId,
  });

  return job;
};

// Get all jobs with filtering and pagination
const getAllJobs = async (filters, currentUser) => {
  const {
    page = 1,
    limit = 10,
    search,
    location,
    employmentType,
    workplaceType,
    experienceLevel,
    skills,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = filters;

  const query = {};

  // Candidates should see published jobs only.
  // Recruiters/admins can see all jobs.
  if (currentUser.role === "candidate") {
    query.status = "published";
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { company: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  if (location) {
    query.location = { $regex: location, $options: "i" };
  }

  if (employmentType) {
    query.employmentType = employmentType;
  }

   if (workplaceType) {
    query.workplaceType = workplaceType;
  }

  if (experienceLevel) {
    query.experienceLevel = experienceLevel;
  }

  if (skills) {
    const skillList = Array.isArray(skills) ? skills : [skills];

    if (skillList.length > 0) {
      query.skills = {
        $in: skillList.map((skill) => new RegExp(skill, "i")),
      };
    }
  }

  const skip = (Number(page) - 1) * Number(limit);

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [jobs, totalJobs] = await Promise.all([
    Job.find(query)
      .populate("createdBy", "name email")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),

    Job.countDocuments(query),
  ]);

  return {
    jobs,
    pagination: {
      totalJobs,
      currentPage: Number(page),
      totalPages: Math.ceil(totalJobs / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Get one job by ID
const getJobById = async (jobId, currentUser) => {
  const job = await Job.findById(jobId)
    .populate("createdBy", "name email");

  if (!job) {
    throw createError("Job not found", 404);
  }

  // Candidates cannot view draft or closed jobs.
  if (
    currentUser.role === "candidate" &&
    job.status !== "published"
  ) {
    throw createError("Job not found", 404);
  }

  return job;
};

// Get jobs created by the logged-in recruiter
const getMyJobs = async (userId, filters) => {
  const {
    page = 1,
    limit = 10,
  } = filters;

  const skip = (Number(page) - 1) * Number(limit);

  const query = { createdBy: userId };

  const [jobs, totalJobs] = await Promise.all([
    Job.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    Job.countDocuments(query),
  ]);

  return {
    jobs,
    pagination: {
      totalJobs,
      currentPage: Number(page),
      totalPages: Math.ceil(totalJobs / Number(limit)),
      pageSize: Number(limit),
    },
  };
};

// Update a job
const updateJob = async (jobId, updateData, currentUser) => {
  const job = await Job.findById(jobId);

  if (!job) {
    throw createError("Job not found", 404);
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    job.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to update this job",
      403
    );
  }

  // Prevent invalid salary ranges.
  const nextMin = updateData.salary?.min ?? job.salary?.min;
  const nextMax = updateData.salary?.max ?? job.salary?.max;

  if (
    nextMin != null &&
    nextMax != null &&
    nextMin > nextMax
  ) {
    throw createError(
      "Minimum salary cannot be greater than maximum salary",
      400
    );
  }

  Object.assign(job, updateData);

  await job.save();

  return job;
};

// Delete a job
const deleteJob = async (jobId, currentUser) => {
  const job = await Job.findById(jobId);

  if (!job) {
    throw createError("Job not found", 404);
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    job.createdBy.toString() === currentUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createError(
      "You are not allowed to delete this job",
      403
    );
  }

  // Do not silently delete jobs that have applications.
  const applicationCount = await Application.countDocuments({
    jobId: job._id,
  });

  if (applicationCount > 0) {
    throw createError(
      "This job has applications. Close the job instead of deleting it.",
      409
    );
  }

  await job.deleteOne();

  return { message: "Job deleted successfully" };
};



module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  getMyJobs,
  updateJob,
  deleteJob,
};
