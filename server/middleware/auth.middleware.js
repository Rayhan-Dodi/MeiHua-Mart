const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const { sendError } = require('../utils/response');

// ── Verify JWT access token ────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return sendError(res, 401, 'Not authenticated. Please log in.');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select(
      '-passwordHash -auth.refreshToken -auth.twoFactorSecret'
    );

    if (!user) return sendError(res, 401, 'User no longer exists.');
    if (user.status === 'banned') return sendError(res, 403, 'Account has been banned.');
    if (user.status === 'suspended') return sendError(res, 403, 'Account is suspended.');

    // Check if password was changed after token was issued
    if (user.auth?.passwordChangedAt) {
      const changedTs = parseInt(user.auth.passwordChangedAt.getTime() / 1000, 10);
      if (decoded.iat < changedTs) {
        return sendError(res, 401, 'Password recently changed. Please log in again.');
      }
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Token expired. Please refresh your session.');
    }
    return sendError(res, 401, 'Invalid token.');
  }
};

// ── Optional auth (does not fail if no token) ─────────────────────────────────
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-passwordHash');
  } catch (_) { /* ignore */ }
  next();
};

module.exports = { protect, optionalAuth };
