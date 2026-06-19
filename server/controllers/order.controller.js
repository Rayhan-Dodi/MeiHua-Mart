const Order   = require('../models/Order.model');
const Product = require('../models/Product.model');
const RFQ     = require('../models/RFQ.model');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { emitToUser }   = require('../utils/socket');
const emailService     = require('../utils/email');

// ── POST /api/v1/orders ───────────────────────────────────────────────────────
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shipping, payment, rfqId, notes, isTradeAssurance } = req.body;

  if (!items?.length) return sendError(res, 400, 'Order must have at least one item.');

  // Validate items and compute totals
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || product.status !== 'active') {
      return sendError(res, 400, `Product ${item.productId} is not available.`);
    }
    if (item.qty < product.pricing.moq) {
      return sendError(res, 400, `Minimum order quantity for "${product.title?.en}" is ${product.pricing.moq} units.`);
    }

    // Find applicable tier price
    let unitPrice = product.pricing.basePrice;
    if (product.pricing.tiers?.length) {
      const tier = product.pricing.tiers
        .filter(t => item.qty >= t.minQty && (!t.maxQty || item.qty <= t.maxQty))
        .sort((a, b) => b.minQty - a.minQty)[0];
      if (tier) unitPrice = tier.price;
    }

    const totalPrice = unitPrice * item.qty;
    subtotal += totalPrice;

    orderItems.push({
      product:    product._id,
      sku:        product.sku,
      title:      product.title?.en,
      image:      product.media?.images?.[0]?.url,
      unitPrice,
      currency:   product.pricing.currency || 'USD',
      qty:        item.qty,
      totalPrice,
      hsCode:     product.hsCode,
      specifications: item.specifications || [],
    });
  }

  // Get supplier from first product (all items must be same supplier for this MVP)
  const firstProduct = await Product.findById(items[0].productId);
  const supplierId   = firstProduct.supplier;

  const platformFeeRate = 0.03; // 3%
  const platformFee     = subtotal * platformFeeRate;
  const total           = subtotal + (shipping?.freight || 0) + platformFee;

  const order = await Order.create({
    buyer:    req.user._id,
    supplier: supplierId,
    rfq:      rfqId,
    items:    orderItems,
    pricing: {
      subtotal,
      freight:     shipping?.freight || 0,
      platformFee,
      total,
      currency:    'USD',
    },
    shipping: {
      incoterms:    shipping?.incoterms || 'FOB',
      originPort:   shipping?.originPort,
      destPort:     shipping?.destPort,
      destCountry:  shipping?.destCountry || req.user.profile?.country,
      destAddress:  shipping?.destAddress,
    },
    payment: { method: payment?.method || 'pending', status: 'pending' },
    isTradeAssurance: !!isTradeAssurance,
    notes,
  });

  // Update RFQ status if originated from RFQ
  if (rfqId) {
    await RFQ.findByIdAndUpdate(rfqId, { status: 'converted', resultingOrder: order._id });
  }

  // Notify supplier
  emitToUser(supplierId.toString(), 'new_order', {
    orderId:     order._id,
    orderNumber: order.orderNumber,
    buyer:       req.user.profile?.company || req.user.profile?.firstName,
    total:       order.pricing.total,
  });

  // Send email notifications
  try {
    await emailService.sendOrderConfirmation(req.user.email, order);
  } catch (err) { /* non-blocking */ }

  return sendSuccess(res, 201, 'Order placed successfully.', { order });
});

// ── GET /api/v1/orders ────────────────────────────────────────────────────────
exports.getOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;

  const filter = {};
  if (req.user.role === 'buyer')    filter.buyer    = req.user._id;
  if (req.user.role === 'supplier') filter.supplier = req.user._id;
  if (status) filter.status = status;

  const total  = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate('buyer',    'profile.firstName profile.lastName profile.company profile.country')
    .populate('supplier', 'profile.company profile.country')
    .select('-statusHistory -documents -adminNotes');

  return sendPaginated(res, orders, total, page, limit);
});

// ── GET /api/v1/orders/:id ────────────────────────────────────────────────────
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('buyer',    'profile email')
    .populate('supplier', 'profile email')
    .populate('items.product', 'title media.images slug');

  if (!order) return sendError(res, 404, 'Order not found.');

  // Access control
  const isOwner = order.buyer._id.equals(req.user._id) ||
                  order.supplier._id.equals(req.user._id);
  const isAdmin = ['admin','superadmin'].includes(req.user.role);
  if (!isOwner && !isAdmin) return sendError(res, 403, 'Access denied.');

  return sendSuccess(res, 200, 'Order details.', { order });
});

// ── PATCH /api/v1/orders/:id/status ──────────────────────────────────────────
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note, trackingNumber, carrier, estimatedDelivery } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) return sendError(res, 404, 'Order not found.');

  const isSupplier = order.supplier.equals(req.user._id);
  const isAdmin    = ['admin','superadmin'].includes(req.user.role);
  if (!isSupplier && !isAdmin) return sendError(res, 403, 'Access denied.');

  // Supplier can only move to certain statuses
  const supplierAllowed = ['confirmed','production','quality_check','ready_to_ship','shipped'];
  if (isSupplier && !supplierAllowed.includes(status)) {
    return sendError(res, 403, `Suppliers cannot set status to "${status}".`);
  }

  const prevStatus = order.status;
  order.status = status;
  order.statusHistory.push({ status, note, updatedBy: req.user._id });

  if (trackingNumber)    order.shipping.trackingNumber = trackingNumber;
  if (carrier)           order.shipping.carrier = carrier;
  if (estimatedDelivery) order.shipping.estimatedDelivery = new Date(estimatedDelivery);

  await order.save();

  // Notify buyer of status change
  emitToUser(order.buyer.toString(), 'order_status_update', {
    orderId:     order._id,
    orderNumber: order.orderNumber,
    prevStatus,
    newStatus:   status,
  });

  return sendSuccess(res, 200, 'Order status updated.', { order });
});

// ── POST /api/v1/orders/:id/dispute ──────────────────────────────────────────
exports.openDispute = asyncHandler(async (req, res) => {
  const { reason, description, evidence } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return sendError(res, 404, 'Order not found.');
  if (!order.buyer.equals(req.user._id)) return sendError(res, 403, 'Only the buyer can open a dispute.');
  if (order.dispute.isOpen) return sendError(res, 400, 'Dispute already open.');
  if (!['delivered','shipped','in_transit'].includes(order.status)) {
    return sendError(res, 400, 'Disputes can only be opened after shipment.');
  }

  order.dispute = { isOpen: true, reason, description, evidence, openedAt: new Date() };
  order.status  = 'disputed';
  order.statusHistory.push({ status: 'disputed', note: reason, updatedBy: req.user._id });
  await order.save();

  emitToUser(order.supplier.toString(), 'dispute_opened', { orderId: order._id, orderNumber: order.orderNumber });
  return sendSuccess(res, 200, 'Dispute opened.', { order });
});

// ── POST /api/v1/orders/:id/confirm-delivery ─────────────────────────────────
exports.confirmDelivery = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return sendError(res, 404, 'Order not found.');
  if (!order.buyer.equals(req.user._id)) return sendError(res, 403, 'Only the buyer can confirm delivery.');

  order.status = 'delivered';
  order.shipping.actualDelivery = new Date();
  order.payment.escrowReleased  = true;
  order.payment.escrowReleaseAt = new Date();
  order.statusHistory.push({ status: 'delivered', updatedBy: req.user._id });
  await order.save();

  emitToUser(order.supplier.toString(), 'delivery_confirmed', { orderId: order._id, orderNumber: order.orderNumber });
  return sendSuccess(res, 200, 'Delivery confirmed. Payment released to supplier.', { order });
});
