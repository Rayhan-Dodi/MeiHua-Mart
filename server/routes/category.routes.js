const express = require('express');
const router  = express.Router();
const Category = require('../models/Category.model');
const { cache } = require('../config/redis');
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/role.middleware');

// ── GET /api/v1/categories — full tree ────────────────────────────────────────
router.get('/', asyncHandler(async (req, res) => {
  const cached = await cache.get('categories:tree');
  if (cached) return sendSuccess(res, 200, 'Categories.', { categories: cached });

  const cats = await Category.find({ level: 1, isActive: true })
    .sort({ sortOrder: 1 })
    .populate({
      path: 'children',
      match: { isActive: true },
      options: { sort: { sortOrder: 1 } },
      populate: {
        path: 'children',
        match: { isActive: true },
        options: { sort: { sortOrder: 1 } },
        populate: {
          path: 'children',
          match: { isActive: true },
          options: { sort: { sortOrder: 1 } },
        }
      }
    });

  await cache.set('categories:tree', cats, 3600); // cache 1 hour
  return sendSuccess(res, 200, 'Categories.', { categories: cats });
}));

// ── GET /api/v1/categories/:slug ──────────────────────────────────────────────
router.get('/:slug', asyncHandler(async (req, res) => {
  const cat = await Category.findOne({ slug: req.params.slug, isActive: true })
    .populate('ancestors', 'name slug level')
    .populate({ path: 'children', match: { isActive: true }, options: { sort: { sortOrder: 1 } } });
  if (!cat) return sendError(res, 404, 'Category not found.');
  return sendSuccess(res, 200, 'Category.', { category: cat });
}));

// ── Admin: POST /api/v1/categories ────────────────────────────────────────────
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const cat = await Category.create(req.body);
  await cache.del('categories:tree');
  return sendSuccess(res, 201, 'Category created.', { category: cat });
}));

// ── Admin: PATCH /api/v1/categories/:id ───────────────────────────────────────
router.patch('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!cat) return sendError(res, 404, 'Category not found.');
  await cache.del('categories:tree');
  return sendSuccess(res, 200, 'Category updated.', { category: cat });
}));

module.exports = router;
