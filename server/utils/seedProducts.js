/**
 * Seed script for demo products on MeiHua Mart.
 * Run AFTER seedCategories.js and after at least one supplier user exists.
 * Usage: node server/utils/seedProducts.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const slugify  = require('slugify');
const Product  = require('../models/Product.model');
const Category = require('../models/Category.model');
const User     = require('../models/User.model');
const Supplier = require('../models/Supplier.model');

const slug = (s) => slugify(s, { lower: true, strict: true }) + '-' + Math.random().toString(36).slice(2, 7);

const SAMPLE_PRODUCTS = [
  {
    categoryPath: 'electronics/electronics-consumer-electronics/electronics-consumer-electronics-smartphones',
    title: 'Xiaomi Redmi Note 13 Pro 5G 256GB Unlocked Android Smartphone',
    brand: 'Xiaomi', hsCode: '851713', countryOrigin: 'CN',
    basePrice: 148, moq: 100, incoterms: 'FOB', originPort: 'Shanghai',
    tiers: [{ minQty: 100, price: 148 }, { minQty: 500, price: 138 }, { minQty: 1000, price: 130 }],
  },
  {
    categoryPath: 'apparel-fashion/apparel-fashion-mens-wear/apparel-fashion-mens-wear-t-shirts',
    title: '100% Cotton Plain T-Shirts Wholesale Men Crew Neck 180GSM',
    brand: 'OEM', hsCode: '610910', countryOrigin: 'BD',
    basePrice: 1.85, moq: 500, incoterms: 'EXW', originPort: 'Dhaka',
    tiers: [{ minQty: 500, price: 1.85 }, { minQty: 2000, price: 1.6 }],
  },
  {
    categoryPath: 'chemicals-raw-materials/chemicals-raw-materials-plastics-rubber/chemicals-raw-materials-plastics-rubber-pp-granules',
    title: 'PP Homopolymer Granules T30S Natural Color 25kg Bag',
    brand: 'Sinopec', hsCode: '390210', countryOrigin: 'CN',
    basePrice: 980, moq: 5, incoterms: 'FOB', originPort: 'Tianjin',
    tiers: [],
  },
  {
    categoryPath: 'renewable-energy/renewable-energy-solar/renewable-energy-solar-solar-panels',
    title: 'Monocrystalline Solar Panel 550W Half-Cell PERC Tier 1',
    brand: 'Longi', hsCode: '854140', countryOrigin: 'CN',
    basePrice: 0.22, moq: 100, incoterms: 'CIF', originPort: 'Xian',
    tiers: [{ minQty: 100, price: 0.22 }, { minQty: 500, price: 0.19 }],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding sample products...');

  // Find or warn about a supplier user
  let supplierUser = await User.findOne({ role: 'supplier' });
  if (!supplierUser) {
    console.log('No supplier user found — creating a demo supplier...');
    supplierUser = await User.create({
      email: 'demo-supplier@meihuamart.com',
      passwordHash: 'Demo12345!',
      role: 'supplier',
      status: 'active',
      profile: { firstName: 'Demo', lastName: 'Supplier', company: 'MeiHua Demo Trading Co.', country: 'CN' },
      verification: { emailVerified: true, kycStatus: 'verified' },
    });
    await Supplier.create({
      user: supplierUser._id,
      company: { name: 'MeiHua Demo Trading Co.', country: 'CN', type: 'manufacturer' },
      tier: 'gold',
    });
  }

  let created = 0;
  for (const p of SAMPLE_PRODUCTS) {
    const cat = await Category.findOne({ slug: p.categoryPath.split('/').pop() });
    const product = await Product.create({
      slug: slug(p.title),
      title: { en: p.title },
      description: { en: `High quality ${p.title} from a verified MeiHua Mart supplier. Bulk wholesale pricing available.` },
      supplier: supplierUser._id,
      category: { l3: cat?._id, path: p.categoryPath },
      hsCode: p.hsCode, brand: p.brand, countryOrigin: p.countryOrigin,
      pricing: { basePrice: p.basePrice, currency: 'USD', moq: p.moq, tiers: p.tiers },
      shipping: { incoterms: p.incoterms, originPort: p.originPort, leadTimeDays: 20, leadTimeMax: 35 },
      status: 'active',
      featuredUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    });
    created++;
    console.log(`  ✓ ${product.title.en}`);
  }

  console.log(`✅ Seeded ${created} sample products.`);
  await mongoose.disconnect();
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
