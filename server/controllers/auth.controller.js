const crypto = require('crypto');
const User     = require('../models/User.model');
const Supplier = require('../models/Supplier.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { cache } = require('../config/redis');
const emailService = require('../utils/email');
const logger = require('../utils/logger');

// ── POST /api/v1/auth/register ────────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { email, password, role, firstName, lastName, company, country, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return sendError(res, 409, 'Email already registered.');

  // Create user
  const user = await User.create({
    email,
    passwordHash: password,   // pre-save hook will hash it
    role: role === 'supplier' ? 'supplier' : 'buyer',
    profile: { firstName, lastName, company, country: country || 'BD', phone },
    status: 'pending_verification',
  });

  // Create supplier profile if registering as supplier
  if (role === 'supplier') {
    await Supplier.create({
      user: user._id,
      company: { name: company, country: country || 'CN' },
    });
  }

  // Generate email verification token
  const emailToken = crypto.randomBytes(32).toString('hex');
  user.verification.emailToken = crypto.createHash('sha256').update(emailToken).digest('hex');
  user.verification.emailTokenExpiry = Date.now() + 24 * 60 * 60 * 1000; // 24h
  await user.save({ validateBeforeSave: false });

  // Send verification email
  try {
    await emailService.sendVerificationEmail(user.email, emailToken, user.profile.language || 'en');
  } catch (err) {
    logger.error('Email send failed:', err.message);
  }

  const accessToken  = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.auth.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return sendSuccess(res, 201, 'Registration successful. Please verify your email.', {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  });
});

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+passwordHash +auth.loginAttempts +auth.lockUntil +auth.refreshToken');

  if (!user) return sendError(res, 401, 'Invalid email or password.');

  // Check account lock
  if (user.isLocked) return sendError(res, 429, 'Account temporarily locked. Try again later.');

  // Verify password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await user.incrementLoginAttempts();
    return sendError(res, 401, 'Invalid email or password.');
  }

  // Check account status
  if (user.status === 'banned')    return sendError(res, 403, 'Account banned. Contact support.');
  if (user.status === 'suspended') return sendError(res, 403, 'Account suspended. Contact support.');

  // Reset login attempts
  if (user.auth.loginAttempts > 0) {
    await user.updateOne({
      $set: { 'auth.loginAttempts': 0 },
      $unset: { 'auth.lockUntil': 1 },
    });
  }

  // Update last login
  user.auth.lastLogin = new Date();

  const accessToken  = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.auth.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return sendSuccess(res, 200, 'Login successful.', {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  });
});

// ── POST /api/v1/auth/refresh ─────────────────────────────────────────────────
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return sendError(res, 400, 'Refresh token required.');

  // Check blacklist
  const blacklisted = await cache.get(`blacklist:${refreshToken}`);
  if (blacklisted) return sendError(res, 401, 'Token revoked.');

  let decoded;
  try { decoded = verifyRefreshToken(refreshToken); }
  catch { return sendError(res, 401, 'Invalid or expired refresh token.'); }

  const user = await User.findById(decoded.id).select('+auth.refreshToken');
  if (!user || user.auth.refreshToken !== refreshToken) {
    return sendError(res, 401, 'Refresh token mismatch.');
  }

  const newAccess  = generateAccessToken(user._id, user.role);
  const newRefresh = generateRefreshToken(user._id);

  // Rotate refresh token
  user.auth.refreshToken = newRefresh;
  await user.save({ validateBeforeSave: false });

  // Blacklist old refresh token for 7 days
  await cache.set(`blacklist:${refreshToken}`, 1, 7 * 24 * 60 * 60);

  return sendSuccess(res, 200, 'Token refreshed.', {
    accessToken: newAccess,
    refreshToken: newRefresh,
  });
});

// ── POST /api/v1/auth/logout ──────────────────────────────────────────────────
exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await cache.set(`blacklist:${refreshToken}`, 1, 7 * 24 * 60 * 60);
    await User.findByIdAndUpdate(req.user._id, { $unset: { 'auth.refreshToken': 1 } });
  }
  return sendSuccess(res, 200, 'Logged out successfully.');
});

// ── GET /api/v1/auth/verify-email/:token ──────────────────────────────────────
exports.verifyEmail = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    'verification.emailToken': hashed,
    'verification.emailTokenExpiry': { $gt: Date.now() },
  });

  if (!user) return sendError(res, 400, 'Invalid or expired verification token.');

  user.verification.emailVerified = true;
  user.verification.emailToken    = undefined;
  user.verification.emailTokenExpiry = undefined;
  if (user.status === 'pending_verification') user.status = 'active';
  await user.save({ validateBeforeSave: false });

  return sendSuccess(res, 200, 'Email verified successfully.');
});

// ── POST /api/v1/auth/forgot-password ────────────────────────────────────────
exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  // Always return 200 to prevent email enumeration
  if (!user) return sendSuccess(res, 200, 'If that email exists, a reset link was sent.');

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.auth.passwordResetToken  = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.auth.passwordResetExpiry = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save({ validateBeforeSave: false });

  try {
    await emailService.sendPasswordResetEmail(user.email, resetToken);
  } catch (err) {
    user.auth.passwordResetToken  = undefined;
    user.auth.passwordResetExpiry = undefined;
    await user.save({ validateBeforeSave: false });
    return sendError(res, 500, 'Failed to send reset email. Try again.');
  }

  return sendSuccess(res, 200, 'Password reset link sent to your email.');
});

// ── POST /api/v1/auth/reset-password/:token ───────────────────────────────────
exports.resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    'auth.passwordResetToken': hashed,
    'auth.passwordResetExpiry': { $gt: Date.now() },
  });

  if (!user) return sendError(res, 400, 'Invalid or expired reset token.');

  user.passwordHash = req.body.password;
  user.auth.passwordResetToken  = undefined;
  user.auth.passwordResetExpiry = undefined;
  user.auth.refreshToken        = undefined;  // invalidate all sessions
  await user.save();

  return sendSuccess(res, 200, 'Password reset successful. Please log in.');
});

// ── GET /api/v1/auth/me ───────────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  return sendSuccess(res, 200, 'User profile.', { user: sanitizeUser(user) });
});

// ── PATCH /api/v1/auth/me ─────────────────────────────────────────────────────
exports.updateMe = asyncHandler(async (req, res) => {
  const allowed = ['profile.firstName','profile.lastName','profile.company',
                   'profile.phone','profile.language','profile.currency',
                   'profile.bio','profile.country'];
  const updates = {};
  allowed.forEach(key => {
    const [top, sub] = key.split('.');
    if (req.body[sub] !== undefined) updates[key] = req.body[sub];
  });

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
  return sendSuccess(res, 200, 'Profile updated.', { user: sanitizeUser(user) });
});

// ── Helper: strip sensitive fields ───────────────────────────────────────────
const sanitizeUser = (user) => {
  const u = user.toObject ? user.toObject() : { ...user };
  delete u.passwordHash;
  delete u.auth?.refreshToken;
  delete u.auth?.twoFactorSecret;
  delete u.auth?.passwordResetToken;
  delete u.verification?.emailToken;
  return u;
};
