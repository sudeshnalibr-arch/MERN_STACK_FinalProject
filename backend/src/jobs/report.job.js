
const cron = require("node-cron");
const logger = require("../logger/logger");

const reportJobs = new Map();

/**
 * Schedule a report-generation task.
 *
 * @param {string} jobName - Unique report job name
 * @param {string} cronExpression - Cron schedule
 * @param {Function} task - Async report-generation function
 */
const scheduleReportJob = (jobName, cronExpression, task) => {
  if (!cron.validate(cronExpression)) {
    throw new Error(`Invalid cron expression: ${cronExpression}`);
  }

  if (reportJobs.has(jobName)) {
    throw new Error(`Report job "${jobName}" is already scheduled`);
  }

  if (typeof task !== "function") {
    throw new Error("Report job task must be a function");
  }

  const job = cron.schedule(
    cronExpression,
    async () => {
      const startedAt = Date.now();

      logger.info(`Report job started: ${jobName}`);

      try {
        await task();

        const duration = Date.now() - startedAt;

        logger.info(`Report job completed: ${jobName}`, {
          durationMs: duration,
        });
      } catch (error) {
        logger.error(`Report job failed: ${jobName}`, {
          error: error.message,
          stack: error.stack,
        });
      }
    },
    {
      timezone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }
  );

  reportJobs.set(jobName, job);

  logger.info(`Report job scheduled: ${jobName}`);

  return job;
};

const stopReportJob = (jobName) => {
  const job = reportJobs.get(jobName);

  if (!job) {
    logger.warn(`Report job not found: ${jobName}`);
    return false;
  }

  job.stop();
  reportJobs.delete(jobName);

  logger.info(`Report job stopped: ${jobName}`);

  return true;
};

const stopAllReportJobs = () => {
  for (const [jobName, job] of reportJobs) {
    job.stop();
    logger.info(`Report job stopped: ${jobName}`);
  }

  reportJobs.clear();
};

module.exports = {
  scheduleReportJob,
  stopReportJob,
  stopAllReportJobs,
};
