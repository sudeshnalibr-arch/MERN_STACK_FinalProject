const cron = require("node-cron");
const logger = require("../logger/logger");

const activeJobs = new Map();

/**
 * Schedule a background job.
 */
const scheduleJob = (jobName, cronExpression, task) => {
  if (!jobName || typeof task !== "function") {
    throw new Error("Job name and task function are required");
  }

  if (!cron.validate(cronExpression)) {
    throw new Error(`Invalid cron expression: ${cronExpression}`);
  }

  // Avoid duplicate job registration.
  if (activeJobs.has(jobName)) {
    logger.warn("Job already exists", { jobName });
    return activeJobs.get(jobName);
  }

  const job = cron.schedule(
    cronExpression,
    async () => {
      const startedAt = Date.now();

      try {
        logger.info("Background job started", { jobName });

        await task();

        logger.info("Background job completed", {
          jobName,
          duration: `${Date.now() - startedAt}ms`,
        });
      } catch (error) {
        logger.error("Background job failed", {
          jobName,
          error: error.message,
        });
      }
    },
    {
      timezone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }
  );

  activeJobs.set(jobName, job);

  logger.info("Background job scheduled", {
    jobName,
    cronExpression,
  });

  return job;
};

/**
 * Stop a specific job.
 */
const stopJob = (jobName) => {
  const job = activeJobs.get(jobName);

  if (!job) {
    logger.warn("Job not found", { jobName });
    return false;
  }

  job.stop();
  activeJobs.delete(jobName);

  logger.info("Background job stopped", { jobName });

  return true;
};

/**
 * Stop all scheduled jobs.
 */
const stopAllJobs = () => {
  for (const [jobName, job] of activeJobs.entries()) {
    job.stop();

    logger.info("Background job stopped", { jobName });
  }

  activeJobs.clear();
};

/**
 * Get all registered jobs.
 */
const getActiveJobs = () => {
  return Array.from(activeJobs.keys());
};

module.exports = {
  scheduleJob,
  stopJob,
  stopAllJobs,
  getActiveJobs,
};