const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const authCtrl = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { authLimiter, sensitiveActionLimiter } = require('../middleware/rateLimit.middleware');
const validate = require('../middleware/validate.middleware');

// ── Public routes ──────────────────────────────────────────────────────────────
router.post('/register', authLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['buyer','supplier']),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
], validate, authCtrl.register);

router.post('/login', authLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], validate, authCtrl.login);

router.post('/refresh',         authCtrl.refreshToken);
router.get ('/verify-email/:token', authCtrl.verifyEmail);
router.post('/forgot-password', sensitiveActionLimiter, authCtrl.forgotPassword);
router.post('/reset-password/:token', [
  body('password').isLength({ min: 8 }),
], validate, authCtrl.resetPassword);

// ── Protected routes ──────────────────────────────────────────────────────────
router.use(protect);
router.post('/logout',   authCtrl.logout);
router.get ('/me',       authCtrl.getMe);
router.patch('/me',      authCtrl.updateMe);

module.exports = router;
