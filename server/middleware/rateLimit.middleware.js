const rateLimit = require('express-rate-limit');
const { getRedis } = require('../config/redis');

// ── Helper: Redis store for rate limiting ────────────────────────────────────
const makeRedisStore = (prefix) => ({
  async increment(key) {
    const fullKey = `rl:${prefix}:${key}`;
    const client = getRedis();
    const current = await client.incr(fullKey);
    if (current === 1) await client.expire(fullKey, 60);
    return { totalHits: current, resetTime: new Date(Date.now() + 60000) };
  },
  async decrement(key) { /* not needed */ },
  async resetKey(key) { await getRedis().del(`rl:${prefix}:${key}`); },
});

// ── General API limiter — 100 req/min per IP ──────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
  skip: (req) => req.user?.role === 'admin', // admins bypass
});

// ── Auth limiter — 10 attempts per 15 min ────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts. Try again in 15 minutes.' },
});

// ── Strict limiter for password reset / OTP — 5 per hour ─────────────────────
const sensitiveActionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many sensitive requests. Try again in 1 hour.' },
});

// ── Search limiter — 60 req/min ───────────────────────────────────────────────
const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

// ── Upload limiter — 10 req/min ───────────────────────────────────────────────
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'Upload rate limit exceeded.' },
});

module.exports = { apiLimiter, authLimiter, sensitiveActionLimiter, searchLimiter, uploadLimiter };
