const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const Order   = require('../models/Order.model');
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { cache } = require('../config/redis');

router.use(protect);

// ── GET /api/v1/tracking/:orderId ────────────────────────────────────────────
router.get('/:orderId', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId).select('buyer supplier shipping status statusHistory');
  if (!order) return sendError(res, 404, 'Order not found.');

  const isOwner = order.buyer.equals(req.user._id) || order.supplier.equals(req.user._id);
  const isAdmin  = ['admin','superadmin'].includes(req.user.role);
  if (!isOwner && !isAdmin) return sendError(res, 403, 'Access denied.');

  const tracking = order.shipping;
  if (!tracking?.trackingNumber) {
    return sendSuccess(res, 200, 'Tracking info.', {
      status: order.status,
      tracking: null,
      message: 'Tracking number not yet assigned.',
    });
  }

  const cacheKey = `tracking:${tracking.trackingNumber}`;
  const cached = await cache.get(cacheKey);
  if (cached) return sendSuccess(res, 200, 'Tracking info.', { tracking: cached, order: { status: order.status } });

  // DHL tracking
  let events = [];
  if (tracking.carrier === 'DHL') {
    try {
      const resp = await axios.get(
        `https://api-eu.dhl.com/track/shipments?trackingNumber=${tracking.trackingNumber}`,
        { headers: { 'DHL-API-Key': process.env.DHL_API_KEY }, timeout: 5000 }
      );
      const shipment = resp.data?.shipments?.[0];
      events = shipment?.events?.map(e => ({
        timestamp:   e.timestamp,
        location:    `${e.location?.address?.addressLocality}, ${e.location?.address?.countryCode}`,
        description: e.description,
        status:      e.status,
      })) || [];
    } catch { /* fallback to order status history */ }
  }

  // Fallback: use order status history as timeline
  if (!events.length) {
    events = order.statusHistory.map(h => ({
      timestamp:   h.updatedAt,
      description: h.status.replace(/_/g, ' ').toUpperCase(),
      note:        h.note,
      status:      h.status,
    }));
  }

  const result = {
    trackingNumber: tracking.trackingNumber,
    carrier:        tracking.carrier,
    currentStatus:  order.status,
    originPort:     tracking.originPort,
    destPort:       tracking.destPort,
    estimatedDelivery: tracking.estimatedDelivery,
    actualDelivery:    tracking.actualDelivery,
    events,
  };

  await cache.set(cacheKey, result, 300);
  return sendSuccess(res, 200, 'Tracking info.', { tracking: result });
}));

module.exports = router;
