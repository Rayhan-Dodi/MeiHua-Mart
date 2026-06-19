const express = require('express');
const router  = express.Router();
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const axios   = require('axios');
const Order   = require('../models/Order.model');
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { protect } = require('../middleware/auth.middleware');
const { emitToUser } = require('../utils/socket');

// ── POST /api/v1/payments/initiate ────────────────────────────────────────────
router.post('/initiate', protect, asyncHandler(async (req, res) => {
  const { orderId, method } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return sendError(res, 404, 'Order not found.');
  if (!order.buyer.equals(req.user._id)) return sendError(res, 403, 'Access denied.');
  if (order.payment.status === 'paid') return sendError(res, 400, 'Order already paid.');

  const amountUSD = order.pricing.total;

  switch (method) {
    case 'stripe': {
      const paymentIntent = await stripe.paymentIntents.create({
        amount:   Math.round(amountUSD * 100), // cents
        currency: 'usd',
        metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
      });
      return sendSuccess(res, 200, 'Stripe payment initiated.', {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      });
    }

    case 'bkash': {
      // bKash tokenized payment flow
      const tokenRes = await axios.post(`${process.env.BKASH_BASE_URL}/tokenized/checkout/token/grant`, {
        app_key: process.env.BKASH_APP_KEY,
        app_secret: process.env.BKASH_APP_SECRET,
      }, {
        headers: {
          username: process.env.BKASH_USERNAME,
          password: process.env.BKASH_PASSWORD,
          'Content-Type': 'application/json',
        }
      });
      const token = tokenRes.data.id_token;

      // Convert USD to BDT (use fx-service in production)
      const BDT_RATE = 110;
      const amountBDT = (amountUSD * BDT_RATE).toFixed(2);

      const createRes = await axios.post(`${process.env.BKASH_BASE_URL}/tokenized/checkout/create`, {
        mode:              '0011',
        payerReference:    req.user.email,
        callbackURL:       `${process.env.SERVER_URL}/api/v1/payments/callback/bkash`,
        amount:            amountBDT,
        currency:          'BDT',
        intent:            'sale',
        merchantInvoiceNumber: order.orderNumber,
      }, {
        headers: {
          Authorization: token,
          'X-APP-Key': process.env.BKASH_APP_KEY,
          'Content-Type': 'application/json',
        }
      });

      return sendSuccess(res, 200, 'bKash payment initiated.', {
        bkashURL:  createRes.data.bkashURL,
        paymentID: createRes.data.paymentID,
        amountBDT,
      });
    }

    case 'nagad': {
      // Nagad payment initiation (simplified)
      return sendSuccess(res, 200, 'Nagad payment initiated.', {
        redirectUrl: `https://api.mynagad.com/api/dfs/check-out/initialize`,
        orderId,
        method: 'nagad',
      });
    }

    default:
      return sendError(res, 400, `Payment method "${method}" not supported yet.`);
  }
}));

// ── POST /api/v1/payments/webhook/stripe — Stripe webhook ────────────────────
router.post('/webhook/stripe', asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    const order = await Order.findById(pi.metadata.orderId);
    if (order) {
      order.payment.status        = 'paid';
      order.payment.transactionId = pi.id;
      order.payment.paidAt        = new Date();
      order.status                = 'confirmed';
      order.statusHistory.push({ status: 'confirmed', note: 'Payment confirmed via Stripe' });
      await order.save();

      emitToUser(order.buyer.toString(),    'payment_confirmed', { orderId: order._id });
      emitToUser(order.supplier.toString(), 'new_confirmed_order', { orderId: order._id });
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object;
    const order = await Order.findById(pi.metadata.orderId);
    if (order) {
      order.payment.status = 'failed';
      await order.save();
    }
  }

  res.json({ received: true });
}));

// ── GET /api/v1/payments/callback/bkash — bKash callback ─────────────────────
router.get('/callback/bkash', asyncHandler(async (req, res) => {
  const { paymentID, status, merchantInvoiceNumber } = req.query;

  if (status === 'success') {
    const order = await Order.findOne({ orderNumber: merchantInvoiceNumber });
    if (order) {
      order.payment.status        = 'paid';
      order.payment.method        = 'bkash';
      order.payment.transactionId = paymentID;
      order.payment.paidAt        = new Date();
      order.status                = 'confirmed';
      order.statusHistory.push({ status: 'confirmed', note: 'Payment confirmed via bKash' });
      await order.save();
    }
    return res.redirect(`${process.env.CLIENT_URL}/buyer/orders/${order?._id}?payment=success`);
  }

  return res.redirect(`${process.env.CLIENT_URL}/buyer/orders?payment=failed`);
}));

module.exports = router;
