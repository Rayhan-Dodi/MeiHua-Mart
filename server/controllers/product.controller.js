const Product  = require('../models/Product.model');
const Supplier = require('../models/Supplier.model');
const Category = require('../models/Category.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { cache } = require('../config/redis');
const slugify  = require('slugify');

// ── GET /api/v1/products ──────────────────────────────────────────────────────
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 24,
    category, brand, country, minPrice, maxPrice,
    moq, incoterms, supplierTier, tradeAssurance,
    sort = 'createdAt', order = 'desc',
    status = 'active',
  } = req.query;

  const filter = { status };

  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) {
      // Match products in this category or any of its descendants
      filter['$or'] = [
        { 'category.l1': cat._id },
        { 'category.l2': cat._id },
        { 'category.l3': cat._id },
        { 'category.l4': cat._id },
      ];
    }
  }

  if (brand)    filter.brand = new RegExp(brand, 'i');
  if (country)  filter.countryOrigin = country;
  if (incoterms)filter['shipping.incoterms'] = incoterms;
  if (tradeAssurance === 'true') filter['tradeAssurance.enabled'] = true;

  if (minPrice || maxPrice) {
    filter['pricing.basePrice'] = {};
    if (minPrice) filter['pricing.basePrice'].$gte = Number(minPrice);
    if (maxPrice) filter['pricing.basePrice'].$lte = Number(maxPrice);
  }

  if (moq) filter['pricing.moq'] = { $lte: Number(moq) };

  // Supplier tier filter
  if (supplierTier) {
    const supplierIds = await Supplier.find({ tier: supplierTier }).distinct('user');
    filter.supplier = { $in: supplierIds };
  }

  const sortObj = { [sort === 'price' ? 'pricing.basePrice' : sort === 'views' ? 'stats.views' : sort === 'orders' ? 'stats.orders' : 'createdAt']: order === 'asc' ? 1 : -1 };

  const skip  = (page - 1) * limit;
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort(sortObj)
    .skip(skip)
    .limit(Number(limit))
    .populate('supplier', 'profile.displayName profile.company')
    .populate('category.l1 category.l2 category.l3', 'name slug icon')
    .select('-description -specifications -compliance -seo');

  return sendPaginated(res, products, total, page, limit);
});

// ── GET /api/v1/products/:id ──────────────────────────────────────────────────
exports.getProduct = asyncHandler(async (req, res) => {
  const cacheKey = `product:${req.params.id}`;
  const cached = await cache.get(cacheKey);
  if (cached) return sendSuccess(res, 200, 'Product.', { product: cached });

  const product = await Product.findOne({
    $or: [{ _id: req.params.id }, { slug: req.params.id }],
    status: 'active',
  })
    .populate('supplier', 'profile.displayName profile.company profile.country')
    .populate('category.l1 category.l2 category.l3 category.l4', 'name slug');

  if (!product) return sendError(res, 404, 'Product not found.');

  // Increment view count asynchronously
  Product.findByIdAndUpdate(product._id, { $inc: { 'stats.views': 1 } }).exec();

  await cache.set(cacheKey, product, 300); // cache 5 minutes
  return sendSuccess(res, 200, 'Product.', { product });
});

// ── POST /api/v1/products ─────────────────────────────────────────────────────
exports.createProduct = asyncHandler(async (req, res) => {
  const supplierId = req.user._id;

  // Validate supplier exists
  const supplier = await Supplier.findOne({ user: supplierId });
  if (!supplier) return sendError(res, 403, 'Supplier profile not found.');

  // Check product limit based on subscription
  const productCount = await Product.countDocuments({ supplier: supplierId, status: { $ne: 'cancelled' } });
  if (productCount >= supplier.subscription.maxProducts) {
    return sendError(res, 403, `Product limit reached (${supplier.subscription.maxProducts}). Upgrade your plan.`);
  }

  // Generate unique slug
  const baseSlug = slugify(req.body.title?.en || 'product', { lower: true, strict: true });
  let slug = baseSlug;
  let count = 0;
  while (await Product.findOne({ slug })) {
    slug = `${baseSlug}-${++count}`;
  }

  const product = await Product.create({
    ...req.body,
    supplier: supplierId,
    slug,
    status: supplier.tier === 'basic' ? 'pending_review' : 'active',
  });

  // Update supplier stats
  await Supplier.findByIdAndUpdate(supplier._id, { $inc: { 'performance.totalProducts': 1 } });

  // Update category product count
  if (product.category?.l1) {
    await Category.findByIdAndUpdate(product.category.l1, { $inc: { productCount: 1 } });
  }

  return sendSuccess(res, 201, 'Product created.', { product });
});

// ── PUT /api/v1/products/:id ──────────────────────────────────────────────────
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    supplier: req.user._id,
  });

  if (!product) return sendError(res, 404, 'Product not found or not yours.');

  // Don't allow direct status change through this endpoint
  delete req.body.status;
  delete req.body.supplier;
  delete req.body.stats;

  Object.assign(product, req.body);
  await product.save();

  await cache.del(`product:${req.params.id}`);
  await cache.del(`product:${product.slug}`);

  return sendSuccess(res, 200, 'Product updated.', { product });
});

// ── DELETE /api/v1/products/:id ───────────────────────────────────────────────
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    supplier: req.user._id,
  });
  if (!product) return sendError(res, 404, 'Product not found or not yours.');

  product.status = 'suspended';
  await product.save();

  await cache.del(`product:${req.params.id}`);
  return sendSuccess(res, 200, 'Product removed from listing.');
});

// ── GET /api/v1/products/supplier/:supplierId ─────────────────────────────────
exports.getSupplierProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 24 } = req.query;
  const filter = { supplier: req.params.supplierId, status: 'active' };
  const total    = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate('category.l1 category.l2', 'name slug');

  return sendPaginated(res, products, total, page, limit);
});

// ── GET /api/v1/products/featured ─────────────────────────────────────────────
exports.getFeaturedProducts = asyncHandler(async (req, res) => {
  const cacheKey = 'products:featured';
  const cached = await cache.get(cacheKey);
  if (cached) return sendSuccess(res, 200, 'Featured products.', { products: cached });

  const products = await Product.find({ status: 'active', featuredUntil: { $gte: new Date() } })
    .sort({ 'stats.orders': -1 })
    .limit(20)
    .populate('supplier', 'profile.company profile.country')
    .select('title pricing.basePrice pricing.moq media.images shipping countryOrigin stats slug');

  await cache.set(cacheKey, products, 600);
  return sendSuccess(res, 200, 'Featured products.', { products });
});
