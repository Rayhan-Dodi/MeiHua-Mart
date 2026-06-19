const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label:    { type: String, default: 'Office' },
  line1:    String,
  line2:    String,
  city:     String,
  state:    String,
  zip:      String,
  country:  { type: String, default: 'BD' },
  isDefault:{ type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  // ── Identity ──────────────────────────────────────────
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  passwordHash: { type: String, select: false },

  role: {
    type: String,
    enum: ['buyer', 'supplier', 'admin', 'superadmin'],
    default: 'buyer',
  },

  // ── Profile ───────────────────────────────────────────
  profile: {
    firstName:   { type: String, trim: true },
    lastName:    { type: String, trim: true },
    displayName: { type: String, trim: true },
    company:     { type: String, trim: true },
    jobTitle:    { type: String, trim: true },
    phone:       { type: String, trim: true },
    country:     { type: String, default: 'BD' },  // ISO 3166-1 alpha-2
    language:    { type: String, enum: ['en','bn','zh','ar','hi','es','fr'], default: 'en' },
    currency:    { type: String, enum: ['BDT','CNY','USD','EUR','GBP','AED','SAR','INR','JPY'], default: 'USD' },
    avatar:      { type: String },                 // S3 URL
    bio:         { type: String, maxlength: 500 },
  },

  // ── Addresses ─────────────────────────────────────────
  addresses: [addressSchema],

  // ── Verification ──────────────────────────────────────
  verification: {
    emailVerified:    { type: Boolean, default: false },
    emailToken:       { type: String, select: false },
    emailTokenExpiry: { type: Date, select: false },
    phoneVerified:    { type: Boolean, default: false },
    phoneOTP:         { type: String, select: false },
    phoneOTPExpiry:   { type: Date, select: false },
    kycStatus:        { type: String, enum: ['none','pending','submitted','verified','rejected'], default: 'none' },
    kycRejectedReason:{ type: String },
    kycSubmittedAt:   { type: Date },
    kycVerifiedAt:    { type: Date },
  },

  // ── Auth ──────────────────────────────────────────────
  auth: {
    oauthProviders: [{
      provider: { type: String, enum: ['google','wechat','facebook'] },
      id: String,
      _id: false,
    }],
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret:  { type: String, select: false },
    refreshToken:     { type: String, select: false },
    passwordResetToken:   { type: String, select: false },
    passwordResetExpiry:  { type: Date, select: false },
    lastLogin:        { type: Date },
    loginAttempts:    { type: Number, default: 0 },
    lockUntil:        { type: Date },
  },

  // ── Status ────────────────────────────────────────────
  status: {
    type: String,
    enum: ['active', 'suspended', 'banned', 'pending_verification'],
    default: 'pending_verification',
  },
  suspendedReason: String,

  // ── Stats ─────────────────────────────────────────────
  stats: {
    totalOrders:   { type: Number, default: 0 },
    totalSpend:    { type: Number, default: 0 },      // in USD
    totalRFQs:     { type: Number, default: 0 },
  },

  // ── Notifications ─────────────────────────────────────
  notifications: {
    email:  { type: Boolean, default: true },
    sms:    { type: Boolean, default: true },
    push:   { type: Boolean, default: true },
  },

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
userSchema.index({ email: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ 'profile.country': 1 });
userSchema.index({ createdAt: -1 });

// ── Virtuals ──────────────────────────────────────────────────────────────────
userSchema.virtual('profile.fullName').get(function () {
  return `${this.profile?.firstName || ''} ${this.profile?.lastName || ''}`.trim();
});

userSchema.virtual('isLocked').get(function () {
  return !!(this.auth?.lockUntil && this.auth.lockUntil > Date.now());
});

// ── Pre-save: hash password ────────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

// ── Methods ───────────────────────────────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.incrementLoginAttempts = async function () {
  const LOCK_TIME = 2 * 60 * 60 * 1000; // 2 hours
  const MAX_ATTEMPTS = 5;

  if (this.auth.lockUntil && this.auth.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { 'auth.loginAttempts': 1 },
      $unset: { 'auth.lockUntil': 1 },
    });
  }

  const updates = { $inc: { 'auth.loginAttempts': 1 } };
  if (this.auth.loginAttempts + 1 >= MAX_ATTEMPTS && !this.isLocked) {
    updates.$set = { 'auth.lockUntil': Date.now() + LOCK_TIME };
  }
  return this.updateOne(updates);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
