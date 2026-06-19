const express = require('express');
const router  = express.Router();
const { sendSuccess, sendError } = require('../utils/response');
const { asyncHandler } = require('../middleware/error.middleware');
const { cache } = require('../config/redis');

// ── Simplified HS code database (extend to full 6-digit DB in production) ────
const HS_DATA = {
  '851713': { desc:'Smartphones & Handsets', bdDuty:25, vat:15, rd:1, ait:5 },
  '847130': { desc:'Laptops & Notebooks', bdDuty:5, vat:15, rd:0, ait:5 },
  '520942': { desc:'Denim Fabric 85%+ Cotton', bdDuty:12, vat:15, rd:0, ait:5 },
  '390210': { desc:'Polypropylene Granules PP', bdDuty:5, vat:15, rd:0, ait:5 },
  '721410': { desc:'Structural Steel H-beam', bdDuty:15, vat:15, rd:0, ait:5 },
  '854140': { desc:'Solar Panels / Cells', bdDuty:0, vat:0, rd:0, ait:0 },
  '900118': { desc:'Medical Imaging Ultrasound', bdDuty:0, vat:0, rd:0, ait:5 },
  '610910': { desc:'Cotton T-Shirts Knitted', bdDuty:25, vat:15, rd:3, ait:5 },
  '850760': { desc:'Lithium Battery Packs', bdDuty:10, vat:15, rd:0, ait:5 },
  '640299': { desc:'Sports Footwear Rubber/Plastic', bdDuty:25, vat:15, rd:3, ait:5 },
  '842710': { desc:'Electric Forklifts', bdDuty:5, vat:15, rd:0, ait:5 },
  '844630': { desc:'Flat Knitting Machines', bdDuty:1, vat:15, rd:0, ait:5 },
  '330499': { desc:'Beauty / Skincare Products', bdDuty:25, vat:15, rd:5, ait:5 },
  '100630': { desc:'Rice Semi/Wholly Milled', bdDuty:25, vat:15, rd:0, ait:5 },
  '940161': { desc:'Upholstered Seats / Sofas', bdDuty:25, vat:15, rd:0, ait:5 },
  '847950': { desc:'Industrial Robots', bdDuty:1, vat:15, rd:0, ait:5 },
  '852580': { desc:'CCTV & Surveillance Cameras', bdDuty:25, vat:15, rd:0, ait:5 },
};

// ── GET /api/v1/trade/hs-lookup/:code ────────────────────────────────────────
router.get('/hs-lookup/:code', asyncHandler(async (req, res) => {
  const code = req.params.code.replace(/\D/g, '').slice(0, 6);
  const hs   = HS_DATA[code];
  if (!hs) return sendError(res, 404, `HS code ${code} not found in database.`);
  return sendSuccess(res, 200, 'HS code info.', { code, ...hs });
}));

// ── POST /api/v1/trade/duty-calc ─────────────────────────────────────────────
router.post('/duty-calc', asyncHandler(async (req, res) => {
  const { hsCode, invoiceValueUSD, freightUSD = 0, insuranceUSD = 0, destCountry = 'BD' } = req.body;
  if (!hsCode || !invoiceValueUSD) return sendError(res, 400, 'hsCode and invoiceValueUSD required.');

  const hs = HS_DATA[hsCode];
  if (!hs) return sendError(res, 404, `HS code ${hsCode} not in database.`);

  const cifValue  = +invoiceValueUSD + +freightUSD + +insuranceUSD;
  const BDT_RATE  = 110.5; // use fx-service in production

  // Bangladesh import duty calculation
  const customsDutyUSD  = cifValue * (hs.bdDuty / 100);
  const vatBase         = cifValue + customsDutyUSD;
  const vatUSD          = vatBase * (hs.vat / 100);
  const rdUSD           = cifValue * (hs.rd / 100);    // regulatory duty
  const aitUSD          = cifValue * (hs.ait / 100);   // advance income tax
  const totalDutyUSD    = customsDutyUSD + vatUSD + rdUSD + aitUSD;
  const landedCostUSD   = cifValue + totalDutyUSD;

  return sendSuccess(res, 200, 'Duty calculation.', {
    hsCode,
    description:      hs.desc,
    destCountry,
    breakdown: {
      invoiceValue:   +invoiceValueUSD,
      freight:        +freightUSD,
      insurance:      +insuranceUSD,
      cifValue:       +cifValue.toFixed(2),
      customsDuty:    { rate: `${hs.bdDuty}%`, usd: +customsDutyUSD.toFixed(2) },
      vat:            { rate: `${hs.vat}%`,     usd: +vatUSD.toFixed(2) },
      regulatoryDuty: { rate: `${hs.rd}%`,      usd: +rdUSD.toFixed(2) },
      advanceIT:      { rate: `${hs.ait}%`,     usd: +aitUSD.toFixed(2) },
      totalDuty:      +totalDutyUSD.toFixed(2),
      landedCostUSD:  +landedCostUSD.toFixed(2),
      landedCostBDT:  +(landedCostUSD * BDT_RATE).toFixed(2),
    },
  });
}));

// ── POST /api/v1/trade/import-cost ───────────────────────────────────────────
router.post('/import-cost', asyncHandler(async (req, res) => {
  const {
    hsCode, productValueUSD, qty,
    weightKG, volumeCBM,
    originCountry = 'CN', destCountry = 'BD',
    carrier = 'sea', incoterms = 'FOB',
  } = req.body;

  // Freight estimate (simplified — use real carrier APIs in production)
  let freightUSD = 0;
  if (carrier === 'sea') {
    // Sea freight CN→BD approx $25-35/CBM, min $150
    freightUSD = Math.max(150, (volumeCBM || weightKG / 500 || 1) * 30);
  } else if (carrier === 'air') {
    // Air freight $4–6/kg
    freightUSD = (weightKG || 1) * 5;
  } else if (carrier === 'dhl') {
    freightUSD = (weightKG || 1) * 8 + 50; // DHL surcharges
  }

  const insuranceUSD = productValueUSD * 0.005; // 0.5%
  const cifValue     = +productValueUSD + freightUSD + insuranceUSD;

  const hs = HS_DATA[hsCode] || { bdDuty: 25, vat: 15, rd: 0, ait: 5 };
  const customsDutyUSD = cifValue * (hs.bdDuty / 100);
  const vatUSD         = (cifValue + customsDutyUSD) * (hs.vat / 100);
  const rdUSD          = cifValue * (hs.rd / 100);
  const aitUSD         = cifValue * (hs.ait / 100);

  const totalDuty  = customsDutyUSD + vatUSD + rdUSD + aitUSD;
  const clearing   = 150;   // clearing & forwarding fees
  const portCharges= 80;
  const landedCost = cifValue + totalDuty + clearing + portCharges;
  const perUnit    = qty ? landedCost / qty : landedCost;
  const BDT_RATE   = 110.5;

  return sendSuccess(res, 200, 'Import cost breakdown.', {
    summary: {
      productValue:  +productValueUSD.toFixed(2),
      freight:       +freightUSD.toFixed(2),
      insurance:     +insuranceUSD.toFixed(2),
      cifValue:      +cifValue.toFixed(2),
      totalDutyTax:  +totalDuty.toFixed(2),
      clearingFees:  +(clearing + portCharges).toFixed(2),
      totalLandedCostUSD: +landedCost.toFixed(2),
      totalLandedCostBDT: +(landedCost * BDT_RATE).toFixed(2),
      ...(qty && { costPerUnitUSD: +perUnit.toFixed(2), costPerUnitBDT: +(perUnit * BDT_RATE).toFixed(2) }),
    },
    duties: {
      customsDuty:    { rate: `${hs.bdDuty}%`, usd: +customsDutyUSD.toFixed(2) },
      vat:            { rate: `${hs.vat}%`,     usd: +vatUSD.toFixed(2) },
      regulatoryDuty: { rate: `${hs.rd}%`,      usd: +rdUSD.toFixed(2) },
      advanceIT:      { rate: `${hs.ait}%`,     usd: +aitUSD.toFixed(2) },
    },
    carrier, incoterms, originCountry, destCountry,
  });
}));

// ── GET /api/v1/trade/incoterms ───────────────────────────────────────────────
router.get('/incoterms', asyncHandler(async (req, res) => {
  const incoterms = [
    { code:'EXW', name:'Ex Works', risk:'Buyer from factory gate', freight:'Buyer', common: true },
    { code:'FOB', name:'Free On Board', risk:'Seller to origin port, buyer from vessel', freight:'Buyer', common: true },
    { code:'CIF', name:'Cost Insurance Freight', risk:'Seller to destination port', freight:'Seller', common: true },
    { code:'CNF', name:'Cost and Freight', risk:'Seller to destination port (no insurance)', freight:'Seller', common: true },
    { code:'DDP', name:'Delivered Duty Paid', risk:'Seller to buyer door including duty', freight:'Seller', common: true },
    { code:'DAP', name:'Delivered At Place', risk:'Seller to named destination (duty on buyer)', freight:'Seller', common: false },
    { code:'FAS', name:'Free Alongside Ship', risk:'Seller to origin port quay', freight:'Buyer', common: false },
  ];
  return sendSuccess(res, 200, 'Incoterms.', { incoterms });
}));

module.exports = router;
