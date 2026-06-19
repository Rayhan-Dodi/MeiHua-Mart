const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  supplier:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  unitPrice:     { type: Number, required: true },
  currency:      { type: String, default: 'USD' },
  moq:           { type: Number },
  totalPrice:    { type: Number },
  incoterms:     String,
  originPort:    String,
  leadTimeDays:  Number,
  validUntil:    Date,
  notes:         String,
  attachments:   [String],   // S3 URLs
  status: {
    type: String,
    enum: ['pending','accepted','rejected','expired','negotiating'],
    default: 'pending',
  },
  submittedAt:   { type: Date, default: Date.now },
  respondedAt:   Date,
}, { _id: true });

const rfqSchema = new mongoose.Schema({
  // ── Identity ──────────────────────────────────────────
  rfqNumber: { type: String, unique: true },   // RFQ-2025-0001234

  // ── Buyer ─────────────────────────────────────────────
  buyer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // ── Product Reference ─────────────────────────────────
  product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  category:  { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },

  // ── RFQ Details ───────────────────────────────────────
  title:           { type: String, required: true },
  description:     { type: String, required: true },
  quantity:        { type: Number, required: true },
  unit:            { type: String, default: 'units' },   // units | kg | MT | m | pcs
  targetPrice:     { type: Number },       // buyer's target price per unit
  targetCurrency:  { type: String, default: 'USD' },
  budget:          { type: Number },       // total budget
  hsCode:          { type: String },
  specifications:  [{ key: String, value: String, _id: false }],
  attachments:     [String],               // S3 URLs

  // ── Shipping ──────────────────────────────────────────
  incoterms:      String,
  destPort:       String,
  destCountry:    { type: String, default: 'BD' },
  requiredByDate: Date,

  // ── Suppliers ─────────────────────────────────────────
  invitedSuppliers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  quotes:           [quoteSchema],
  acceptedQuote:    { type: mongoose.Schema.Types.ObjectId },
  resultingOrder:   { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },

  // ── Status ────────────────────────────────────────────
  status: {
    type: String,
    enum: ['open','in_progress','quoted','closed','cancelled','converted'],
    default: 'open',
    index: true,
  },
  visibility: {
    type: String,
    enum: ['public','private','invited_only'],
    default: 'public',
  },
  expiresAt: Date,

}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
rfqSchema.index({ rfqNumber: 1 });
rfqSchema.index({ buyer: 1, status: 1 });
rfqSchema.index({ status: 1, createdAt: -1 });
rfqSchema.index({ category: 1 });
rfqSchema.index({ hsCode: 1 });

// ── Pre-save: generate rfqNumber ──────────────────────────────────────────────
rfqSchema.pre('save', async function (next) {
  if (!this.rfqNumber) {
    const year = new Date().getFullYear();
    const count = await this.constructor.countDocuments();
    this.rfqNumber = `RFQ-${year}-${String(count + 1).padStart(7, '0')}`;
  }
  next();
});

const RFQ = mongoose.model('RFQ', rfqSchema);
module.exports = RFQ;
