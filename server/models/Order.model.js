const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  sku:         String,
  title:       String,
  image:       String,
  unitPrice:   { type: Number, required: true },
  currency:    { type: String, default: 'USD' },
  qty:         { type: Number, required: true, min: 1 },
  totalPrice:  { type: Number, required: true },
  hsCode:      String,
  specifications: [{ key: String, value: String, _id: false }],
}, { _id: true });

const documentSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['commercial_invoice','packing_list','bill_of_lading','certificate_of_origin',
           'inspection_report','customs_declaration','other'],
  },
  url:        String,     // S3 URL
  filename:   String,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: true });

const statusHistorySchema = new mongoose.Schema({
  status:    String,
  note:      String,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedAt: { type: Date, default: Date.now },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  // ── Identity ──────────────────────────────────────────
  orderNumber: { type: String, unique: true },   // MH-2025-0001234

  // ── Parties ───────────────────────────────────────────
  buyer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rfq:      { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ' },   // optional

  // ── Items ─────────────────────────────────────────────
  items: [orderItemSchema],

  // ── Pricing ───────────────────────────────────────────
  pricing: {
    subtotal:      { type: Number, required: true },    // sum of items
    freight:       { type: Number, default: 0 },
    insurance:     { type: Number, default: 0 },
    customsDuty:   { type: Number, default: 0 },
    tax:           { type: Number, default: 0 },
    platformFee:   { type: Number, default: 0 },
    discount:      { type: Number, default: 0 },
    total:         { type: Number, required: true },
    currency:      { type: String, default: 'USD' },
    exchangeRate:  { type: Number, default: 1 },        // rate at time of order
    buyerCurrency: { type: String },                    // buyer's display currency
    buyerTotal:    { type: Number },                    // total in buyer's currency
  },

  // ── Shipping ──────────────────────────────────────────
  shipping: {
    incoterms:      String,
    originPort:     String,
    originCountry:  String,
    destPort:       String,
    destCountry:    String,
    destAddress:    String,
    carrier:        String,     // DHL | FedEx | Aramex | Maersk | Cainiao
    trackingNumber: String,
    estimatedDelivery: Date,
    actualDelivery:    Date,
    weight:         Number,     // kg
    volume:         Number,     // CBM
    containerNo:    String,
    vesselName:     String,
    flightNo:       String,
  },

  // ── Payment ───────────────────────────────────────────
  payment: {
    method:        String,     // bKash | Alipay | Stripe | SWIFT | Nagad
    status:        { type: String, enum: ['pending','partial','paid','refunded','failed'], default: 'pending' },
    transactionId: String,
    paidAt:        Date,
    escrowReleased:{ type: Boolean, default: false },
    escrowReleaseAt: Date,
    refundAmount:  { type: Number, default: 0 },
    refundReason:  String,
  },

  // ── Status ────────────────────────────────────────────
  status: {
    type: String,
    enum: [
      'pending',          // waiting for payment
      'confirmed',        // payment received
      'production',       // supplier in production
      'quality_check',    // QC / inspection
      'ready_to_ship',    // goods ready at factory
      'shipped',          // handed to carrier
      'in_transit',       // on the way
      'customs',          // at destination customs
      'out_for_delivery', // last mile
      'delivered',        // confirmed delivery
      'disputed',         // dispute raised
      'refunded',
      'cancelled',
    ],
    default: 'pending',
    index: true,
  },
  statusHistory: [statusHistorySchema],

  // ── Documents ─────────────────────────────────────────
  documents: [documentSchema],

  // ── Dispute ───────────────────────────────────────────
  dispute: {
    isOpen:       { type: Boolean, default: false },
    reason:       String,
    description:  String,
    evidence:     [String],     // S3 URLs
    openedAt:     Date,
    resolvedAt:   Date,
    resolution:   String,
    resolvedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },

  // ── Review ────────────────────────────────────────────
  review: {
    submitted:    { type: Boolean, default: false },
    rating:       { type: Number, min: 1, max: 5 },
    comment:      String,
    submittedAt:  Date,
  },

  // ── Misc ──────────────────────────────────────────────
  notes:         String,   // buyer notes
  supplierNotes: String,
  adminNotes:    String,
  isTradeAssurance: { type: Boolean, default: false },
  cancelReason:  String,

}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ supplier: 1, status: 1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'payment.status': 1 });

// ── Pre-save: generate orderNumber ────────────────────────────────────────────
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const year = new Date().getFullYear();
    const count = await this.constructor.countDocuments();
    this.orderNumber = `MH-${year}-${String(count + 1).padStart(7, '0')}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
