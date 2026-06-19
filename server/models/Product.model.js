const mongoose = require('mongoose');

// ── Sub-schemas ───────────────────────────────────────────────────────────────
const i18nString = {
  en: { type: String, default: '' },
  bn: { type: String, default: '' },
  zh: { type: String, default: '' },
  ar: { type: String, default: '' },
  hi: { type: String, default: '' },
};

const priceTierSchema = new mongoose.Schema({
  minQty:  { type: Number, required: true },
  maxQty:  { type: Number },           // null = unlimited
  price:   { type: Number, required: true },  // in USD
  _id: false,
}, { _id: false });

const specificationSchema = new mongoose.Schema({
  key:   { type: String, required: true },
  value: { type: String, required: true },
  unit:  { type: String },
}, { _id: false });

const productSchema = new mongoose.Schema({
  // ── Identity ──────────────────────────────────────────
  sku:  { type: String, unique: true, sparse: true },
  slug: { type: String, unique: true, lowercase: true },

  title:       { type: Object, default: { en: '', bn: '', zh: '', ar: '', hi: '' } },
  description: { type: Object, default: { en: '', bn: '', zh: '', ar: '', hi: '' } },
  shortDesc:   { type: Object, default: { en: '', bn: '', zh: '', ar: '', hi: '' } },
  keywords:    [String],

  // ── Ownership ─────────────────────────────────────────
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // ── Category ──────────────────────────────────────────
  category: {
    l1: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    l2: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    l3: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    l4: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    path: String,   // "electronics/consumer-electronics/smartphones/android-phones"
  },

  // ── Trade / HS ────────────────────────────────────────
  hsCode:       { type: String, index: true },   // 6-digit HS code
  hsDescription:{ type: String },
  brand:        { type: String, trim: true, index: true },
  countryOrigin:{ type: String, default: 'CN' }, // ISO 3166-1

  // ── Specifications ────────────────────────────────────
  specifications: [specificationSchema],

  // ── Pricing ───────────────────────────────────────────
  pricing: {
    basePrice:   { type: Number, required: true },   // per unit, USD
    currency:    { type: String, default: 'USD' },
    moq:         { type: Number, default: 1, index: true },   // Min Order Qty
    tiers:       [priceTierSchema],
    samplePrice: { type: Number },
    sampleMOQ:   { type: Number, default: 1 },
  },

  // ── Shipping ──────────────────────────────────────────
  shipping: {
    incoterms:    { type: String, enum: ['EXW','FOB','CIF','CNF','DDP','DAP','FAS'], default: 'FOB' },
    originPort:   { type: String },      // e.g. "Shanghai"
    originCountry:{ type: String, default: 'CN' },
    leadTimeDays: { type: Number, default: 30 },
    leadTimeMax:  { type: Number },
    packageType:  { type: String },      // e.g. "Carton"
    packageWeight:{ type: Number },      // kg per unit
    packageL:     { type: Number },      // cm
    packageW:     { type: Number },
    packageH:     { type: Number },
    unitsPerCarton: { type: Number },
    sampleAvailable:{ type: Boolean, default: false },
    sampleLeadDays: { type: Number },
  },

  // ── Media ─────────────────────────────────────────────
  media: {
    images: [{ url: String, alt: String, sortOrder: Number }],
    video:  String,             // YouTube or S3 URL
    certImages: [String],       // CE, FCC, etc.
  },

  // ── Compliance ────────────────────────────────────────
  compliance: {
    certifications: [String],   // ["CE","FCC","RoHS","ISO 9001"]
    customsInfo:    String,
    dangerousGoods: { type: Boolean, default: false },
    restrictions:   [String],   // countries where import is restricted
  },

  // ── Trade Assurance ───────────────────────────────────
  tradeAssurance: {
    enabled:       { type: Boolean, default: false },
    coverage:      { type: Number },    // USD coverage amount
    onTimeShipment:{ type: Boolean, default: false },
    qualityRefund: { type: Boolean, default: false },
  },

  // ── Status ────────────────────────────────────────────
  status: {
    type: String,
    enum: ['draft','pending_review','active','rejected','suspended','sold_out'],
    default: 'draft',
    index: true,
  },
  rejectedReason: String,
  featuredUntil:  Date,

  // ── Analytics / Stats ─────────────────────────────────
  stats: {
    views:     { type: Number, default: 0 },
    favorites: { type: Number, default: 0 },
    rfqs:      { type: Number, default: 0 },
    orders:    { type: Number, default: 0 },
    revenue:   { type: Number, default: 0 },
  },

  // ── SEO ───────────────────────────────────────────────
  seo: {
    metaTitle:       String,
    metaDescription: String,
    canonicalUrl:    String,
  },

}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
productSchema.index({ slug: 1 });
productSchema.index({ status: 1, 'category.l1': 1 });
productSchema.index({ 'pricing.basePrice': 1 });
productSchema.index({ 'pricing.moq': 1 });
productSchema.index({ hsCode: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ countryOrigin: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ 'stats.views': -1 });
productSchema.index({ 'stats.orders': -1 });

// Text index for basic search (Elasticsearch handles advanced)
productSchema.index(
  { 'title.en': 'text', 'title.bn': 'text', 'title.zh': 'text', keywords: 'text' },
  { name: 'product_text_index' }
);

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
