const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  // ── Identity ──────────────────────────────────────────
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: {
    en: { type: String, required: true },
    bn: { type: String, default: '' },
    zh: { type: String, default: '' },
    ar: { type: String, default: '' },
    hi: { type: String, default: '' },
    es: { type: String, default: '' },
    fr: { type: String, default: '' },
  },

  // ── Hierarchy ─────────────────────────────────────────
  level:    { type: Number, enum: [1, 2, 3, 4], required: true },
  parent:   { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  path:     { type: String },  // e.g. "electronics/consumer-electronics/smartphones"
  ancestors:[{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],

  // ── Trade ─────────────────────────────────────────────
  hsCodeRange:  { type: String },   // e.g. "8517"
  defaultHsCode:{ type: String },   // most common HS code for this category

  // ── Media ─────────────────────────────────────────────
  icon:         { type: String },   // emoji or S3 URL
  image:        { type: String },   // S3 URL — category card image
  banner:       { type: String },   // S3 URL — category banner

  // ── Display ───────────────────────────────────────────
  sortOrder:    { type: Number, default: 0 },
  featured:     { type: Boolean, default: false },
  isActive:     { type: Boolean, default: true },

  // ── Stats ─────────────────────────────────────────────
  productCount: { type: Number, default: 0 },
  supplierCount:{ type: Number, default: 0 },

  // ── SEO ───────────────────────────────────────────────
  metaTitle:       { type: String },
  metaDescription: { type: String },

}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
categorySchema.index({ slug: 1 });
categorySchema.index({ parent: 1 });
categorySchema.index({ level: 1 });
categorySchema.index({ level: 1, isActive: 1, sortOrder: 1 });
categorySchema.index({ ancestors: 1 });

// ── Virtual: children (populated externally) ──────────────────────────────────
categorySchema.virtual('children', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent',
  options: { sort: { sortOrder: 1 } },
});

// ── Pre-save: build path ───────────────────────────────────────────────────────
categorySchema.pre('save', function (next) {
  if (this.isModified('slug') || this.isModified('parent')) {
    // path is set by controller after resolving parent slugs
  }
  next();
});

const Category = mongoose.model('Category', categorySchema);
module.exports = Category;
