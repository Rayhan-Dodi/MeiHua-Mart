const mongoose = require('mongoose');

const certDocSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: [
      'business_license','trade_registration','export_license','factory_cert',
      'iso_cert','ce_cert','fda_cert','bsti_cert','tax_document','bank_statement',
      'owner_id','other'
    ],
    required: true,
  },
  name:        String,
  url:         String,     // S3 URL
  expiryDate:  Date,
  verified:    { type: Boolean, default: false },
  verifiedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt:  Date,
  rejectedReason: String,
}, { _id: true });

const supplierSchema = new mongoose.Schema({
  // ── Link to User ──────────────────────────────────────
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  // ── Company Info ──────────────────────────────────────
  company: {
    name:         { type: String, required: true, trim: true },
    nameLocal:    String,              // Chinese / Bengali company name
    legalName:    String,
    type:         { type: String, enum: ['manufacturer','trading','distributor','wholesaler','agent'] },
    founded:      Number,             // year
    employees:    String,             // "100-500"
    annualRevenue:String,             // "$1M-$5M"
    registrationNo: String,
    taxId:        String,
    website:      String,
    logo:         String,             // S3 URL
    banner:       String,             // S3 URL
    description:  {
      en: String, bn: String, zh: String, ar: String,
    },
    country:      { type: String, required: true },
    province:     String,
    city:         String,
    address:      String,
    zipCode:      String,
    mainPort:     String,             // "Shanghai" / "Chittagong"
  },

  // ── Tier / Trust ──────────────────────────────────────
  tier: {
    type: String,
    enum: ['basic','verified','gold','trade_assurance','platinum'],
    default: 'basic',
    index: true,
  },
  tierExpiresAt: Date,
  tierStartedAt: Date,

  // ── Trade Assurance ───────────────────────────────────
  tradeAssurance: {
    enabled:        { type: Boolean, default: false },
    coverageAmount: { type: Number, default: 0 },    // USD
    onTimeShipment: { type: Boolean, default: false },
    qualityRefund:  { type: Boolean, default: false },
  },

  // ── Verification Docs ─────────────────────────────────
  documents: [certDocSchema],

  // ── Factory / Production ──────────────────────────────
  factory: {
    verified:     { type: Boolean, default: false },
    inspectedAt:  Date,
    location:     String,
    area:         String,    // "5000 sqm"
    lines:        Number,    // production lines
    machines:     Number,
    photos:       [String],  // S3 URLs
    videoUrl:     String,
  },

  // ── Categories they sell ──────────────────────────────
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  mainCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },

  // ── Export Markets ────────────────────────────────────
  exportCountries: [String],    // ISO country codes
  exportYears:     Number,

  // ── Certifications ────────────────────────────────────
  certifications: [String],     // ["ISO 9001","CE","FCC","RoHS"]

  // ── Response & Performance ────────────────────────────
  performance: {
    responseRate:      { type: Number, default: 0 },   // %
    responseTimeHours: { type: Number, default: 24 },
    onTimeDelivery:    { type: Number, default: 0 },   // %
    qualityScore:      { type: Number, default: 0 },   // 0–5
    avgRating:         { type: Number, default: 0 },
    totalReviews:      { type: Number, default: 0 },
    totalOrders:       { type: Number, default: 0 },
    totalRFQs:         { type: Number, default: 0 },
    totalRevenue:      { type: Number, default: 0 },   // USD
  },

  // ── Subscription ──────────────────────────────────────
  subscription: {
    plan:      { type: String, enum: ['free','basic','gold','platinum'], default: 'free' },
    startedAt: Date,
    expiresAt: Date,
    autoRenew: { type: Boolean, default: false },
    maxProducts: { type: Number, default: 20 },
  },

  // ── Social / Contact ──────────────────────────────────
  contact: {
    salesEmail:    String,
    wechat:        String,
    whatsapp:      String,
    alibaba:       String,
    linkedin:      String,
    tradeManager:  String,
  },

  // ── Status ────────────────────────────────────────────
  isActive:    { type: Boolean, default: true },
  isFeatured:  { type: Boolean, default: false },
  featuredUntil: Date,

}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
supplierSchema.index({ user: 1 });
supplierSchema.index({ tier: 1, isActive: 1 });
supplierSchema.index({ 'company.country': 1 });
supplierSchema.index({ categories: 1 });
supplierSchema.index({ 'performance.avgRating': -1 });
supplierSchema.index({ 'performance.totalOrders': -1 });

const Supplier = mongoose.model('Supplier', supplierSchema);
module.exports = Supplier;
