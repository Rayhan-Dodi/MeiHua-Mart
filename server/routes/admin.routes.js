const express  = require('express');
const router   = express.Router();
const User     = require('../models/User.model');
const Supplier = require('../models/Supplier.model');
const Product  = require('../models/Product.model');
const Order    = require('../models/Order.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/role.middleware');

router.use(protect, adminOnly);

// ── GET /api/v1/admin/dashboard ───────────────────────────────────────────────
router.get('/dashboard', asyncHandler(async (req, res) => {
  const [totalUsers, totalSuppliers, totalProducts, totalOrders, recentOrders] = await Promise.all([
    User.countDocuments(),
    Supplier.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Order.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(5)
      .populate('buyer', 'profile.company profile.firstName')
      .populate('supplier', 'profile.company')
      .select('orderNumber status pricing.total createdAt'),
  ]);

  // GMV — sum of all paid orders
  const gmvResult = await Order.aggregate([
    { $match: { 'payment.status': 'paid' } },
    { $group: { _id: null, gmv: { $sum: '$pricing.total' } } },
  ]);
  const gmv = gmvResult[0]?.gmv || 0;

  // KYC queue count
  const kycPending = await User.countDocuments({ 'verification.kycStatus': 'submitted' });

  // New users last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const newUsers30d   = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

  return sendSuccess(res, 200, 'Dashboard.', {
    stats: { totalUsers, totalSuppliers, totalProducts, totalOrders, gmv, kycPending, newUsers30d },
    recentOrders,
  });
}));

// ── GET /api/v1/admin/users ───────────────────────────────────────────────────
router.get('/users', asyncHandler(async (req, res) => {
  const { page=1, limit=50, role, status, search } = req.query;
  const filter = {};
  if (role)   filter.role   = role;
  if (status) filter.status = status;
  if (search) filter.$or = [
    { email: new RegExp(search, 'i') },
    { 'profile.firstName': new RegExp(search, 'i') },
    { 'profile.company':   new RegExp(search, 'i') },
  ];

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page-1)*limit)
    .limit(+limit)
    .select('-passwordHash -auth');

  return sendPaginated(res, users, total, page, limit);
}));

// ── PATCH /api/v1/admin/users/:id/status ─────────────────────────────────────
router.patch('/users/:id/status', asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id,
    { status, ...(reason && { suspendedReason: reason }) },
    { new: true }
  ).select('-passwordHash');
  if (!user) return sendError(res, 404, 'User not found.');
  return sendSuccess(res, 200, `User ${status}.`, { user });
}));

// ── GET /api/v1/admin/kyc — pending KYC queue ────────────────────────────────
router.get('/kyc', asyncHandler(async (req, res) => {
  const { page=1, limit=20 } = req.query;
  const filter = { 'verification.kycStatus': 'submitted' };
  const total  = await User.countDocuments(filter);
  const users  = await User.find(filter)
    .sort({ 'verification.kycSubmittedAt': 1 })
    .skip((page-1)*limit)
    .limit(+limit)
    .select('email profile verification createdAt');

  // Attach supplier docs
  const supplierIds = users.map(u => u._id);
  const suppliers   = await Supplier.find({ user: { $in: supplierIds } })
    .select('user company documents tier');

  const withDocs = users.map(u => ({
    ...u.toObject(),
    supplierProfile: suppliers.find(s => s.user.equals(u._id)),
  }));

  return sendPaginated(res, withDocs, total, page, limit);
}));

// ── GET /api/v1/admin/products — moderation queue ────────────────────────────
router.get('/products', asyncHandler(async (req, res) => {
  const { page=1, limit=30, status='pending_review' } = req.query;
  const total    = await Product.countDocuments({ status });
  const products = await Product.find({ status })
    .sort({ createdAt: 1 })
    .skip((page-1)*limit)
    .limit(+limit)
    .populate('supplier', 'profile.company profile.country')
    .populate('category.l1', 'name');
  return sendPaginated(res, products, total, page, limit);
}));

// ── PATCH /api/v1/admin/products/:id/status ──────────────────────────────────
router.patch('/products/:id/status', asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  const product = await Product.findByIdAndUpdate(req.params.id,
    { status, ...(reason && { rejectedReason: reason }) },
    { new: true }
  );
  if (!product) return sendError(res, 404, 'Product not found.');
  return sendSuccess(res, 200, `Product ${status}.`, { product });
}));

// ── GET /api/v1/admin/orders ──────────────────────────────────────────────────
router.get('/orders', asyncHandler(async (req, res) => {
  const { page=1, limit=30, status } = req.query;
  const filter = status ? { status } : {};
  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip((page-1)*limit)
    .limit(+limit)
    .populate('buyer', 'profile.firstName profile.company profile.country')
    .populate('supplier', 'profile.company');
  return sendPaginated(res, orders, total, page, limit);
}));

module.exports = router;
