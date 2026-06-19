const express = require('express');
const router  = express.Router();
const RFQ     = require('../models/RFQ.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { emitToUser } = require('../utils/socket');

router.use(protect);

// ── POST /api/v1/rfqs ─────────────────────────────────────────────────────────
router.post('/', requireRole('buyer'), asyncHandler(async (req, res) => {
  const rfq = await RFQ.create({ ...req.body, buyer: req.user._id });
  // Notify invited suppliers
  if (rfq.invitedSuppliers?.length) {
    rfq.invitedSuppliers.forEach(sId => emitToUser(sId.toString(), 'new_rfq', { rfqId: rfq._id }));
  }
  return sendSuccess(res, 201, 'RFQ submitted.', { rfq });
}));

// ── GET /api/v1/rfqs ──────────────────────────────────────────────────────────
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = {};
  if (req.user.role === 'buyer')    filter.buyer = req.user._id;
  if (req.user.role === 'supplier') filter.$or = [
    { visibility: 'public' },
    { invitedSuppliers: req.user._id },
  ];
  if (status) filter.status = status;

  const total = await RFQ.countDocuments(filter);
  const rfqs  = await RFQ.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(+limit)
    .populate('buyer', 'profile.company profile.country profile.firstName');
  return sendPaginated(res, rfqs, total, page, limit);
}));

// ── GET /api/v1/rfqs/:id ──────────────────────────────────────────────────────
router.get('/:id', asyncHandler(async (req, res) => {
  const rfq = await RFQ.findById(req.params.id)
    .populate('buyer', 'profile')
    .populate('quotes.supplier', 'profile');
  if (!rfq) return sendError(res, 404, 'RFQ not found.');
  return sendSuccess(res, 200, 'RFQ.', { rfq });
}));

// ── POST /api/v1/rfqs/:id/quotes — supplier submits a quote ──────────────────
router.post('/:id/quotes', requireRole('supplier'), asyncHandler(async (req, res) => {
  const rfq = await RFQ.findById(req.params.id);
  if (!rfq) return sendError(res, 404, 'RFQ not found.');
  if (rfq.status === 'closed' || rfq.status === 'converted') {
    return sendError(res, 400, 'RFQ is no longer accepting quotes.');
  }

  rfq.quotes.push({ ...req.body, supplier: req.user._id });
  rfq.status = 'quoted';
  await rfq.save();

  emitToUser(rfq.buyer.toString(), 'new_quote', { rfqId: rfq._id, rfqNumber: rfq.rfqNumber });
  return sendSuccess(res, 200, 'Quote submitted.', { rfq });
}));

// ── PATCH /api/v1/rfqs/:id/accept-quote — buyer accepts a quote ───────────────
router.patch('/:id/accept-quote', requireRole('buyer'), asyncHandler(async (req, res) => {
  const rfq = await RFQ.findOne({ _id: req.params.id, buyer: req.user._id });
  if (!rfq) return sendError(res, 404, 'RFQ not found.');
  const quote = rfq.quotes.id(req.body.quoteId);
  if (!quote) return sendError(res, 404, 'Quote not found.');

  quote.status = 'accepted';
  rfq.acceptedQuote = quote._id;
  rfq.status = 'closed';
  await rfq.save();

  emitToUser(quote.supplier.toString(), 'quote_accepted', { rfqId: rfq._id });
  return sendSuccess(res, 200, 'Quote accepted.', { rfq });
}));

module.exports = router;
