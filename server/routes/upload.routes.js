const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const sharp   = require('sharp');
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { uploadLimiter } = require('../middleware/rateLimit.middleware');

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Multer — memory storage (process with sharp before S3)
const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg','image/png','image/webp','image/gif',
                     'application/pdf','application/msword',
                     'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('File type not allowed'), false);
  },
});

// ── POST /api/v1/upload/product-image ─────────────────────────────────────────
router.post('/product-image', protect, uploadLimiter, upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 400, 'No file uploaded.');

  // Resize & convert to WebP
  const processed = await sharp(req.file.buffer)
    .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();

  const key = `products/${req.user._id}/${uuidv4()}.webp`;

  await s3.send(new PutObjectCommand({
    Bucket:      process.env.AWS_S3_BUCKET,
    Key:         key,
    Body:        processed,
    ContentType: 'image/webp',
    CacheControl:'max-age=31536000',
  }));

  const url = `${process.env.AWS_CLOUDFRONT_URL}/${key}`;
  return sendSuccess(res, 200, 'Image uploaded.', { url, key });
}));

// ── POST /api/v1/upload/document ─────────────────────────────────────────────
router.post('/document', protect, uploadLimiter, upload.single('document'), asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 400, 'No file uploaded.');

  const ext = req.file.originalname.split('.').pop().toLowerCase();
  const key = `documents/${req.user._id}/${uuidv4()}.${ext}`;

  await s3.send(new PutObjectCommand({
    Bucket:       process.env.AWS_S3_BUCKET,
    Key:          key,
    Body:         req.file.buffer,
    ContentType:  req.file.mimetype,
    Metadata:     { uploadedBy: req.user._id.toString(), originalName: req.file.originalname },
  }));

  const url = `${process.env.AWS_CLOUDFRONT_URL}/${key}`;
  return sendSuccess(res, 200, 'Document uploaded.', { url, key, filename: req.file.originalname });
}));

// ── POST /api/v1/upload/avatar ────────────────────────────────────────────────
router.post('/avatar', protect, uploadLimiter, upload.single('avatar'), asyncHandler(async (req, res) => {
  if (!req.file) return sendError(res, 400, 'No file uploaded.');

  const processed = await sharp(req.file.buffer)
    .resize(200, 200, { fit: 'cover' })
    .webp({ quality: 90 })
    .toBuffer();

  const key = `avatars/${req.user._id}.webp`;

  await s3.send(new PutObjectCommand({
    Bucket:      process.env.AWS_S3_BUCKET,
    Key:         key,
    Body:        processed,
    ContentType: 'image/webp',
  }));

  const url = `${process.env.AWS_CLOUDFRONT_URL}/${key}`;

  const User = require('../models/User.model');
  await User.findByIdAndUpdate(req.user._id, { 'profile.avatar': url });

  return sendSuccess(res, 200, 'Avatar uploaded.', { url });
}));

module.exports = router;
