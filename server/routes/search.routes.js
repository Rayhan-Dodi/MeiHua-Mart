const express = require('express');
const router  = express.Router();
const Product  = require('../models/Product.model');
const Supplier = require('../models/Supplier.model');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { cache } = require('../config/redis');
const { searchLimiter } = require('../middleware/rateLimit.middleware');

// ── GET /api/v1/search?q=keyword&filters... ───────────────────────────────────
router.get('/', searchLimiter, asyncHandler(async (req, res) => {
  const {
    q = '', page = 1, limit = 24,
    category, brand, country, minPrice, maxPrice,
    moq, incoterms, hsCode, sort = 'relevance',
    type = 'products',  // products | suppliers | all
  } = req.query;

  const cacheKey = `search:${JSON.stringify(req.query)}`;
  const cached = await cache.get(cacheKey);
  if (cached) return res.json({ success: true, ...cached });

  const results = {};

  if (type === 'products' || type === 'all') {
    // MongoDB text search (Elasticsearch in production)
    const productFilter = { status: 'active' };
    if (q)        productFilter.$text = { $search: q };
    if (category) productFilter['category.path'] = new RegExp(category, 'i');
    if (brand)    productFilter.brand = new RegExp(brand, 'i');
    if (country)  productFilter.countryOrigin = country;
    if (hsCode)   productFilter.hsCode = new RegExp(hsCode);
    if (incoterms)productFilter['shipping.incoterms'] = incoterms;
    if (minPrice || maxPrice) {
      productFilter['pricing.basePrice'] = {};
      if (minPrice) productFilter['pricing.basePrice'].$gte = +minPrice;
      if (maxPrice) productFilter['pricing.basePrice'].$lte = +maxPrice;
    }
    if (moq) productFilter['pricing.moq'] = { $lte: +moq };

    const sortObj = sort === 'price_asc'   ? { 'pricing.basePrice': 1  }
                  : sort === 'price_desc'  ? { 'pricing.basePrice': -1 }
                  : sort === 'newest'      ? { createdAt: -1 }
                  : sort === 'popular'     ? { 'stats.orders': -1 }
                  : q                      ? { score: { $meta: 'textScore' } }
                  : { 'stats.orders': -1 };

    const total = await Product.countDocuments(productFilter);
    const products = await Product.find(
      productFilter,
      q ? { score: { $meta: 'textScore' } } : {}
    )
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(+limit)
      .populate('supplier', 'profile.company profile.country')
      .populate('category.l1 category.l2', 'name slug')
      .select('title pricing shipping media.images stats countryOrigin brand hsCode slug');

    results.products = { data: products, total, page: +page, limit: +limit };
  }

  if (type === 'suppliers' || type === 'all') {
    const supplierFilter = { isActive: true };
    if (q) supplierFilter.$or = [
      { 'company.name': new RegExp(q, 'i') },
      { 'company.description.en': new RegExp(q, 'i') },
    ];
    if (country) supplierFilter['company.country'] = country;

    const suppliers = await Supplier.find(supplierFilter)
      .sort({ 'performance.avgRating': -1 })
      .limit(type === 'all' ? 6 : +limit)
      .populate('user', 'profile.displayName')
      .select('company tier performance categories certifications');

    results.suppliers = { data: suppliers, total: suppliers.length };
  }

  // Facets / filters for sidebar
  const facets = {};
  if (type === 'products' || type === 'all') {
    facets.brands    = await Product.distinct('brand',         { status: 'active', $text: q ? { $search: q } : undefined }).catch(() => []);
    facets.countries = await Product.distinct('countryOrigin', { status: 'active' });
    facets.incoterms = await Product.distinct('shipping.incoterms', { status: 'active' });
  }

  const response = { results, facets, query: q };
  await cache.set(cacheKey, response, 120); // cache 2 minutes

  return res.json({ success: true, ...response });
}));

// ── GET /api/v1/search/suggestions?q= ────────────────────────────────────────
router.get('/suggestions', searchLimiter, asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return sendSuccess(res, 200, 'Suggestions.', { suggestions: [] });

  const cacheKey = `suggestions:${q.toLowerCase()}`;
  const cached = await cache.get(cacheKey);
  if (cached) return sendSuccess(res, 200, 'Suggestions.', { suggestions: cached });

  const products = await Product.find(
    { status: 'active', $text: { $search: q } },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(8)
    .select('title.en brand slug');

  const suggestions = products.map(p => ({
    type: 'product',
    label: p.title?.en,
    brand: p.brand,
    slug:  p.slug,
  }));

  await cache.set(cacheKey, suggestions, 300);
  return sendSuccess(res, 200, 'Suggestions.', { suggestions });
}));

module.exports = router;
