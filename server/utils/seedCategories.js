/**
 * Seed script for MeiHua Mart category hierarchy.
 * Run: node server/utils/seedCategories.js
 * Populates all 15 mega-categories (L1) with L2/L3 sub-categories from the platform spec.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const slugify  = require('slugify');
const Category = require('../models/Category.model');
const logger   = require('./logger');

const slug = (s) => slugify(s, { lower: true, strict: true });

// ── Category data: [L1 icon, L1 name, hsRange, [[L2 name, [L3 names...]], ...]] ─
const DATA = [
  ['⚡','Electronics','8471-8543',[
    ['Consumer Electronics',['Smartphones','Tablets','Smart Watches','Earbuds','Speakers','Cameras']],
    ['Computer & Office',['Laptops','Desktops','Monitors','Printers','Storage','Networking']],
    ['Components',['Semiconductors','PCB','Sensors','IC Chips','Connectors']],
    ['Industrial Electronics',['PLC','Automation','CCTV','Solar Equipment','EV Electronics']],
  ]],
  ['🏠','Home & Living','9401-9406',[
    ['Furniture',['Bedroom','Living Room','Dining','Office Furniture']],
    ['Kitchen',['Cookware','Utensils','Storage','Appliances']],
    ['Home Decor',['Lighting','Curtains','Carpets','Wall Decor']],
    ['Smart Home',['Smart Lights','Smart Locks','Smart Cameras','Home Automation']],
    ['Garden & Outdoor',['Garden Tools','Outdoor Furniture','BBQ Equipment']],
  ]],
  ['👗','Apparel & Fashion','6101-6217',[
    ["Men's Wear",['T-Shirts','Shirts','Pants','Jackets','Suits']],
    ["Women's Wear",['Dresses','Tops','Skirts','Abaya','Fashion Wear']],
    ['Kids Wear',['Boys Wear','Girls Wear','Baby Wear']],
    ['Footwear',['Sports Shoes','Casual Shoes','Sandals','Boots']],
    ['Bags & Luggage',['Handbags','Backpacks','Luggage']],
    ['Jewelry',['Gold','Silver','Fashion Jewelry','Gemstones']],
    ['Textile Materials',['Cotton Fabric','Polyester Fabric','Denim Fabric','Garment Accessories']],
  ]],
  ['💄','Beauty & Personal Care','3303-3307',[
    ['Skincare',['Face Wash','Serum','Moisturizer','Sunscreen']],
    ['Hair Care',['Shampoo','Conditioner','Hair Oil','Hair Treatment']],
    ['Cosmetics',['Foundation','Lipstick','Eye Makeup','Makeup Tools']],
    ['Perfume & Fragrance',['Eau de Parfum','Body Mist','Arabic Oud']],
    ['Beauty Equipment',['Facial Devices','Laser Devices','Salon Equipment','Spa Equipment']],
  ]],
  ['⚙️','Industrial Machinery','8419-8462',[
    ['Manufacturing Machinery',['Textile Machinery','Garment Machinery','Plastic Machinery','Packaging Machinery','Printing Machinery']],
    ['Construction Machinery',['Excavators','Loaders','Cranes','Concrete Equipment']],
    ['Agricultural Machinery',['Tractors','Harvesters','Irrigation Systems','Seeders']],
    ['Food Processing',['Bakery Equipment','Beverage Equipment','Meat Processing']],
    ['Automation Systems',['Robotics','PLC Systems','Industrial IoT']],
  ]],
  ['🚗','Vehicle Parts','8701-8714',[
    ['Motorcycle Parts',['Engine','Brake','Suspension','Body Parts']],
    ['Passenger Car Parts',['Engine','Transmission','Brake System','Electrical','Interior']],
    ['Commercial Vehicle Parts',['Truck Parts','Bus Parts','Trailer Parts']],
    ['EV Components',['Battery Packs','BMS','Controllers','Charging Systems']],
    ['Tires & Wheels',['Car Tires','Truck Tires','Alloy Wheels']],
  ]],
  ['🏗️','Construction Materials','7210-6908',[
    ['Structural Materials',['Steel','Cement','Bricks','Concrete']],
    ['Finishing Materials',['Tiles','Paint','Glass','Flooring']],
    ['Roofing Materials',['Metal Roofing','Bitumen Roofing','Roof Tiles']],
    ['Plumbing Materials',['Pipes','Valves','Fittings']],
    ['Electrical Materials',['Cables','Switches','Distribution Boxes']],
  ]],
  ['🏥','Medical Equipment','9018-9022',[
    ['Diagnostic Equipment',['Ultrasound','ECG','X-Ray','MRI']],
    ['Hospital Equipment',['Hospital Beds','Stretchers','ICU Equipment','Patient Monitors']],
    ['Laboratory Equipment',['Microscopes','Centrifuges','Testing Equipment']],
    ['Dental Equipment',['Dental Chairs','Dental Tools','CAD/CAM Dental']],
    ['Rehabilitation Equipment',['Wheelchairs','Walking Aids','Physiotherapy Devices']],
  ]],
  ['🌾','Agriculture & Food','0101-2403',[
    ['Crops & Grains',['Rice','Wheat & Flour','Pulses','Spices','Oilseeds','Sugar']],
    ['Processed Food',['Canned Food','Frozen Food','Dried Food','Beverages','Snacks']],
    ['Agricultural Inputs',['Fertilizers','Pesticides','Seeds']],
  ]],
  ['📦','Packaging & Printing','4819-4823',[
    ['Packaging Materials',['Cartons & Boxes','Plastic Bags','Protective Packaging','Stretch & Wrap Film','Tape & Strapping']],
    ['Printing Services',['Label Printing','Offset Printing','Flexo Printing','Digital & Large Format']],
    ['Industrial Packaging',['Pallet Wrap','Wooden & Plastic Pallets','Bulk Bags']],
  ]],
  ['🧪','Chemicals & Raw Materials','2801-3926',[
    ['Industrial Chemicals',['Acids','Solvents','Pigments & Dyes','Adhesives','Surfactants']],
    ['Plastics & Rubber',['PP Granules','HDPE / LDPE','PVC Compound','Natural Rubber','Synthetic Rubber']],
    ['Metals & Alloys',['Aluminum','Copper','Stainless Steel','Zinc & Lead']],
  ]],
  ['☀️','Renewable Energy','8504-8541',[
    ['Solar',['Solar Panels','Inverters','Batteries','Mounting Systems','Solar Accessories']],
    ['Wind Energy',['Wind Turbines','Wind Generators','Wind Accessories']],
    ['EV & Energy Storage',['Lithium Cells','EV Chargers','BESS / BMS']],
  ]],
  ['🔒','Security & Surveillance','8525-8531',[
    ['CCTV & Cameras',['IP Cameras','Analog CCTV','DVR / NVR Systems','Thermal Cameras']],
    ['Access Control',['Fingerprint Systems','Card Readers','Face Recognition','Gates & Turnstiles']],
    ['Alarms & Detection',['Motion Sensors','Fire Alarms','Alarm Systems']],
  ]],
  ['🚚','Logistics & Warehousing','7308-8427',[
    ['Material Handling',['Forklifts','Conveyor Systems','Cranes & Hoists','Pallet Jacks']],
    ['Storage Solutions',['Racking Systems','Shelving','Mezzanine Floors','Containers']],
  ]],
  ['💼','Business Services',null,[
    ['Trade Services',['Customs Clearance','Inspection Services','Trade Finance','Freight Forwarding']],
    ['Certification',['CE Certification','ISO Certification','Regional Certs','Testing Labs']],
  ]],
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB. Seeding categories...');

  await Category.deleteMany({});
  let l1Count = 0, l2Count = 0, l3Count = 0;

  for (let i = 0; i < DATA.length; i++) {
    const [icon, l1Name, hsRange, l2s] = DATA[i];
    const l1 = await Category.create({
      slug: slug(l1Name), name: { en: l1Name }, level: 1, icon,
      hsCodeRange: hsRange, sortOrder: i, path: slug(l1Name),
    });
    l1Count++;

    for (let j = 0; j < l2s.length; j++) {
      const [l2Name, l3s] = l2s[j];
      const l2 = await Category.create({
        slug: slug(`${l1Name}-${l2Name}`), name: { en: l2Name }, level: 2,
        parent: l1._id, ancestors: [l1._id], sortOrder: j,
        path: `${l1.path}/${slug(l2Name)}`,
      });
      l2Count++;

      for (let k = 0; k < l3s.length; k++) {
        await Category.create({
          slug: slug(`${l1Name}-${l2Name}-${l3s[k]}`), name: { en: l3s[k] }, level: 3,
          parent: l2._id, ancestors: [l1._id, l2._id], sortOrder: k,
          path: `${l2.path}/${slug(l3s[k])}`,
        });
        l3Count++;
      }
    }
  }

  console.log(`✅ Seeded ${l1Count} L1, ${l2Count} L2, ${l3Count} L3 categories.`);
  await mongoose.disconnect();
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
