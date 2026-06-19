const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { cache } = require('../config/redis');

const SUPPORTED = ['BDT','CNY','USD','EUR','GBP','AED','SAR','INR','JPY'];
const FX_TTL    = 15 * 60; // 15 minutes

// ── GET /api/v1/fx/rates ──────────────────────────────────────────────────────
router.get('/rates', asyncHandler(async (req, res) => {
  const cached = await cache.get('fx:rates');
  if (cached) return sendSuccess(res, 200, 'Exchange rates.', { rates: cached, source: 'cache' });

  try {
    // Fixer.io free tier uses EUR as base, convert to USD base
    const response = await axios.get(`http://data.fixer.io/api/latest`, {
      params: {
        access_key: process.env.FIXER_API_KEY,
        symbols: SUPPORTED.join(','),
      },
      timeout: 5000,
    });

    if (!response.data.success) throw new Error('Fixer.io error');

    const fixerRates = response.data.rates;
    const eurToUsd   = fixerRates.USD || 1;

    // Convert all to USD base
    const rates = {};
    SUPPORTED.forEach(cur => {
      rates[cur] = cur === 'USD' ? 1 : (fixerRates[cur] / eurToUsd);
    });

    await cache.set('fx:rates', rates, FX_TTL);
    return sendSuccess(res, 200, 'Exchange rates.', { rates, source: 'live', updatedAt: new Date() });

  } catch (err) {
    // Fallback to hardcoded approximate rates
    const fallback = {
      USD: 1, BDT: 110.5, CNY: 7.24, EUR: 0.92,
      GBP: 0.79, AED: 3.67, SAR: 3.75, INR: 83.1, JPY: 149.5,
    };
    await cache.set('fx:rates', fallback, 300);
    return sendSuccess(res, 200, 'Exchange rates (fallback).', { rates: fallback, source: 'fallback' });
  }
}));

// ── GET /api/v1/fx/convert?from=USD&to=BDT&amount=100 ────────────────────────
router.get('/convert', asyncHandler(async (req, res) => {
  const { from = 'USD', to, amount } = req.query;
  if (!to || !amount) return sendError(res, 400, 'Provide: to, amount');
  if (!SUPPORTED.includes(to) || !SUPPORTED.includes(from)) {
    return sendError(res, 400, `Unsupported currency. Supported: ${SUPPORTED.join(', ')}`);
  }

  const rates  = await cache.get('fx:rates');
  if (!rates)  return sendError(res, 503, 'Exchange rates not available.');

  const amountUSD = parseFloat(amount) / rates[from];
  const converted = amountUSD * rates[to];

  return sendSuccess(res, 200, 'Conversion.', {
    from, to, amount: +amount,
    converted: Math.round(converted * 100) / 100,
    rate: rates[to] / rates[from],
  });
}));

module.exports = router;
