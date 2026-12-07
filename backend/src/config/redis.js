
const Redis = require("ioredis");

let redis;

const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    console.warn("REDIS_URL is not configured. Redis is disabled.");
    return null;
  }

  if (redis) {
    return redis;
  }

  redis = new Redis(process.env.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 5) {
        console.error("Redis connection retries exhausted");
        return null;
      }

      return Math.min(times * 1000, 5000);
    },
  });

  redis.on("connect", () => {
    console.log("Redis connected successfully");
  });

  redis.on("error", (error) => {
    console.error("Redis connection error:", error.message);
  });

  try {
    await redis.connect();
    return redis;
  } catch (error) {
    redis.disconnect();
    redis = null;
    throw error;
  }
};

const getRedis = () => redis;

const disconnectRedis = async () => {
  if (redis) {
    await redis.quit();
    redis = null;
  }
};

module.exports = {
  connectRedis,
  getRedis,
  disconnectRedis,
};
