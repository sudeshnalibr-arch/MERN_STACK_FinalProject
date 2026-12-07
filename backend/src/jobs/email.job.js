
const cron = require("node-cron");
const logger = require("../logger/logger");

// Store scheduled jobs so they can be stopped when needed
const emailJobs = new Map();

/**
 * Schedule an email-related background task.
 *
 * @param {string} jobName - Unique name for the job
 * @param {string} cronExpression - Cron schedule
 * @param {Function} task - Async task to execute
 */
const scheduleEmailJob = (jobName, cronExpression, task) => {
  if (!cron.validate(cronExpression)) {
    throw new Error(`Invalid cron expression: ${cronExpression}`);
  }

  if (emailJobs.has(jobName)) {
    throw new Error(`Email job "${jobName}" is already scheduled`);
  }

  if (typeof task !== "function") {
    throw new Error("Email job task must be a function");
  }

  const job = cron.schedule(
    cronExpression,
    async () => {
      logger.info(`Email job started: ${jobName}`);

      try {
        await task();

        logger.info(`Email job completed: ${jobName}`);
      } catch (error) {
        logger.error(`Email job failed: ${jobName}`, {
          error: error.message,
          stack: error.stack,
        });
      }
    },
    {
      timezone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }
  );

  emailJobs.set(jobName, job);

  logger.info(`Email job scheduled: ${jobName}`);

  return job;
};

const stopEmailJob = (jobName) => {
  const job = emailJobs.get(jobName);

  if (!job) {
    logger.warn(`Email job not found: ${jobName}`);
    return false;
  }

  job.stop();
  emailJobs.delete(jobName);

  logger.info(`Email job stopped: ${jobName}`);

  return true;
};

const stopAllEmailJobs = () => {
  for (const [jobName, job] of emailJobs) {
    job.stop();
    logger.info(`Email job stopped: ${jobName}`);
  }

  emailJobs.clear();
};

module.exports = {
  scheduleEmailJob,
  stopEmailJob,
  stopAllEmailJobs,
};
