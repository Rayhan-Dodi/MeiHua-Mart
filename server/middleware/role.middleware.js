const { sendError } = require('../utils/response');

// ── Role guard — pass in allowed roles ────────────────────────────────────────
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return sendError(res, 401, 'Not authenticated.');
    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, `Access denied. Required role: ${roles.join(' or ')}.`);
    }
    next();
  };
};

// ── Shorthand guards ─────────────────────────────────────────────────────────
const buyerOnly    = requireRole('buyer');
const supplierOnly = requireRole('supplier');
const adminOnly    = requireRole('admin', 'superadmin');
const staffOnly    = requireRole('admin', 'superadmin', 'supplier');
const authOnly     = requireRole('buyer', 'supplier', 'admin', 'superadmin');

// ── Verify KYC for supplier actions ──────────────────────────────────────────
const requireKYC = (req, res, next) => {
  if (!req.user) return sendError(res, 401, 'Not authenticated.');
  if (req.user.role !== 'supplier') return next();
  if (req.user.verification?.kycStatus !== 'verified') {
    return sendError(res, 403, 'Supplier KYC verification required for this action.');
  }
  next();
};

// ── Verify email is confirmed ─────────────────────────────────────────────────
const requireEmailVerified = (req, res, next) => {
  if (!req.user?.verification?.emailVerified) {
    return sendError(res, 403, 'Please verify your email address first.');
  }
  next();
};

module.exports = { requireRole, buyerOnly, supplierOnly, adminOnly, staffOnly, authOnly, requireKYC, requireEmailVerified };
