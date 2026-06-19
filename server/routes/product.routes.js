const express = require('express');
const router  = express.Router();

const productCtrl = require('../controllers/product.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { requireRole, requireKYC } = require('../middleware/role.middleware');

// ── Public routes ──────────────────────────────────────────────────────────────
router.get('/',                          optionalAuth, productCtrl.getProducts);
router.get('/featured',                  productCtrl.getFeaturedProducts);
router.get('/supplier/:supplierId',      productCtrl.getSupplierProducts);
router.get('/:id',                       optionalAuth, productCtrl.getProduct);

// ── Supplier protected routes ──────────────────────────────────────────────────
router.use(protect);
router.post('/',    requireRole('supplier'), requireKYC, productCtrl.createProduct);
router.put('/:id',  requireRole('supplier'), productCtrl.updateProduct);
router.delete('/:id', requireRole('supplier'), productCtrl.deleteProduct);

module.exports = router;
