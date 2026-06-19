const express  = require('express');
const router   = express.Router();
const Supplier = require('../models/Supplier.model');
const Product  = require('../models/Product.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { requireRole, adminOnly } = require('../middleware/role.middleware');
const { cache } = require('../config/redis');

// ── GET /api/v1/suppliers — public supplier directory ─────────────────────────
router.get('/', asyncHandler(async (req, res) => {
  const { page=1, limit=24, country, tier, category, sort='performance.avgRating' } = req.query;
  const filter = { isActive: true };
  if (country)  filter['company.country'] = country;
  if (tier)     filter.tier = tier;
  if (category) filter.categories = category;

  const sortObj = { [sort]: -1 };
  const total     = await Supplier.countDocuments(filter);
  const suppliers = await Supplier.find(filter)
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(+limit)
    .populate('user', 'profile.displayName createdAt')
    .populate('mainCategory', 'name slug icon')
    .select('company tier performance categories certifications tradeAssurance');

  return sendPaginated(res, suppliers, total, page, limit);
}));

// ── GET /api/v1/suppliers/:id — public supplier profile ───────────────────────
router.get('/:id', asyncHandler(async (req, res) => {
  const cacheKey = `supplier:${req.params.id}`;
  const cached = await cache.get(cacheKey);
  if (cached) return sendSuccess(res, 200, 'Supplier.', { supplier: cached });

  const supplier = await Supplier.findOne({
    $or: [{ _id: req.params.id }, { 'user': req.params.id }],
    isActive: true,
  })
    .populate('user', 'profile createdAt')
    .populate('categories', 'name slug icon')
    .populate('mainCategory', 'name slug');

  if (!supplier) return sendError(res, 404, 'Supplier not found.');

  await cache.set(cacheKey, supplier, 600);
  return sendSuccess(res, 200, 'Supplier.', { supplier });
}));

// ── GET /api/v1/suppliers/me/profile — supplier's own profile ─────────────────
router.get('/me/profile', protect, requireRole('supplier'), asyncHandler(async (req, res) => {
  const supplier = await Supplier.findOne({ user: req.user._id })
    .populate('categories', 'name slug')
    .populate('mainCategory', 'name slug');
  if (!supplier) return sendError(res, 404, 'Supplier profile not found.');
  return sendSuccess(res, 200, 'Supplier profile.', { supplier });
}));

// ── PATCH /api/v1/suppliers/me — update own profile ──────────────────────────
router.patch('/me', protect, requireRole('supplier'), asyncHandler(async (req, res) => {
  const prohibited = ['tier','tierExpiresAt','performance','subscription','isActive','isFeatured'];
  prohibited.forEach(k => delete req.body[k]);

  const supplier = await Supplier.findOneAndUpdate(
    { user: req.user._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!supplier) return sendError(res, 404, 'Supplier profile not found.');
  await cache.del(`supplier:${req.user._id}`);
  return sendSuccess(res, 200, 'Profile updated.', { supplier });
}));

// ── POST /api/v1/suppliers/me/documents — upload KYC document reference ───────
router.post('/me/documents', protect, requireRole('supplier'), asyncHandler(async (req, res) => {
  const supplier = await Supplier.findOne({ user: req.user._id });
  if (!supplier) return sendError(res, 404, 'Supplier profile not found.');

  // req.body.url should be the S3 URL from the upload endpoint
  supplier.documents.push(req.body);
  // Set KYC to submitted if all required docs present
  const hasLicense = supplier.documents.some(d => d.type === 'business_license');
  const hasExport  = supplier.documents.some(d => d.type === 'export_license');
  if (hasLicense && hasExport) {
    const User = require('../models/User.model');
    await User.findByIdAndUpdate(req.user._id, {
      'verification.kycStatus': 'submitted',
      'verification.kycSubmittedAt': new Date(),
    });
  }

  await supplier.save();
  return sendSuccess(res, 200, 'Document added.', { documents: supplier.documents });
}));

// ── GET /api/v1/suppliers/:id/stats — performance stats ──────────────────────
router.get('/:id/stats', asyncHandler(async (req, res) => {
  const supplier = await Supplier.findOne({ user: req.params.id }).select('performance tier');
  if (!supplier) return sendError(res, 404, 'Supplier not found.');
  return sendSuccess(res, 200, 'Stats.', { stats: supplier.performance, tier: supplier.tier });
}));

// ── Admin: PATCH /api/v1/suppliers/:id/verify ────────────────────────────────
router.patch('/:id/verify', protect, adminOnly, asyncHandler(async (req, res) => {
  const { kycStatus, rejectedReason, tier } = req.body;
  const User = require('../models/User.model');

  await User.findByIdAndUpdate(req.params.id, {
    'verification.kycStatus': kycStatus,
    'verification.kycVerifiedAt': kycStatus === 'verified' ? new Date() : undefined,
  });

  if (tier) {
    await Supplier.findOneAndUpdate({ user: req.params.id }, {
      tier,
      tierStartedAt: new Date(),
      tierExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    });
  }

  await cache.del(`supplier:${req.params.id}`);
  return sendSuccess(res, 200, `Supplier KYC ${kycStatus}.`);
}));

module.exports = router;
