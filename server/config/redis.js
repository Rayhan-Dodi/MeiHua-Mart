const { createClient } = require('redis');
const logger = require('../utils/logger');

let redisClient = null;

const connectRedis = async () => {
  redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 10) {
          logger.error('Redis: too many retries. Giving up.');
          return new Error('Redis retry limit reached');
        }
        return Math.min(retries * 100, 3000);
      }
    }
  });

  redisClient.on('error', (err) => logger.error('Redis error:', err));
  redisClient.on('connect', () => logger.info('Redis connected'));
  redisClient.on('reconnecting', () => logger.warn('Redis reconnecting...'));

  await redisClient.connect();
  return redisClient;
};

const getRedis = () => {
  if (!redisClient) throw new Error('Redis not initialized. Call connectRedis() first.');
  return redisClient;
};

// ── Cache helpers ─────────────────────────────────────────────────────────────
const cache = {
  async get(key) {
    try {
      const data = await getRedis().get(key);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  },

  async set(key, value, ttlSeconds = 300) {
    try {
      await getRedis().setEx(key, ttlSeconds, JSON.stringify(value));
    } catch (err) {
      logger.warn('Redis set failed:', err.message);
    }
  },

  async del(key) {
    try {
      await getRedis().del(key);
    } catch (err) {
      logger.warn('Redis del failed:', err.message);
    }
  },

  async delPattern(pattern) {
    try {
      const keys = await getRedis().keys(pattern);
      if (keys.length > 0) await getRedis().del(keys);
    } catch (err) {
      logger.warn('Redis delPattern failed:', err.message);
    }
  }
};

module.exports = { connectRedis, getRedis, cache };
