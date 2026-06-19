const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const Order    = require('../models/Order.model');
const Supplier = require('../models/Supplier.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');

const reviewSchema = new mongoose.Schema({
  order:    { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  buyer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',  required: true },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User',  required: true },
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  ratings: {
    overall:       { type: Number, required: true, min: 1, max: 5 },
    quality:       { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    shipping:      { type: Number, min: 1, max: 5 },
    asDescribed:   { type: Number, min: 1, max: 5 },
  },
  title:    String,
  comment:  { type: String, maxlength: 2000 },
  images:   [String],
  isPublic: { type: Boolean, default: true },
}, { timestamps: true });

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

// ── POST /api/v1/reviews ──────────────────────────────────────────────────────
router.post('/', protect, asyncHandler(async (req, res) => {
  const { orderId, ratings, title, comment, images } = req.body;

  const order = await Order.findById(orderId);
  if (!order) return sendError(res, 404, 'Order not found.');
  if (!order.buyer.equals(req.user._id)) return sendError(res, 403, 'Only the buyer can review.');
  if (order.status !== 'delivered') return sendError(res, 400, 'Can only review delivered orders.');
  if (order.review.submitted) return sendError(res, 400, 'Review already submitted for this order.');

  const review = await Review.create({
    order:    orderId,
    buyer:    req.user._id,
    supplier: order.supplier,
    product:  order.items[0]?.product,
    ratings, title, comment, images,
  });

  // Mark order as reviewed
  order.review.submitted   = true;
  order.review.rating      = ratings.overall;
  order.review.comment     = comment;
  order.review.submittedAt = new Date();
  await order.save();

  // Recalculate supplier average rating
  const allReviews = await Review.find({ supplier: order.supplier, isPublic: true });
  const avg = allReviews.reduce((sum, r) => sum + r.ratings.overall, 0) / allReviews.length;
  await Supplier.findOneAndUpdate({ user: order.supplier }, {
    'performance.avgRating':  Math.round(avg * 10) / 10,
    'performance.totalReviews': allReviews.length,
  });

  return sendSuccess(res, 201, 'Review submitted.', { review });
}));

// ── GET /api/v1/reviews/supplier/:supplierId ──────────────────────────────────
router.get('/supplier/:supplierId', asyncHandler(async (req, res) => {
  const { page=1, limit=10 } = req.query;
  const filter = { supplier: req.params.supplierId, isPublic: true };
  const total   = await Review.countDocuments(filter);
  const reviews = await Review.find(filter)
    .sort({ createdAt: -1 })
    .skip((page-1)*limit).limit(+limit)
    .populate('buyer', 'profile.firstName profile.company profile.country profile.avatar')
    .populate('product', 'title.en slug media.images');
  return sendPaginated(res, reviews, total, page, limit);
}));

module.exports = router;
