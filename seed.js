


const { createClient } = require('redis');

const client = createClient({ url: 'redis://localhost:6379' });

const products = [
  { id: 'prd-101', name: 'Wireless Mouse',        description: 'Bluetooth mouse for office use',              value: 25.00 },
  { id: 'prd-102', name: 'Mechanical Keyboard',   description: 'RGB backlit TKL mechanical keyboard',         value: 75.00 },
  { id: 'prd-103', name: 'USB Hub',               description: '7-port USB 3.0 hub with power adapter',       value: 18.00 },
  { id: 'prd-104', name: 'Laptop Stand',           description: 'Adjustable aluminum ergonomic stand',         value: 35.00 },
  { id: 'prd-105', name: 'Webcam HD',              description: '1080p webcam with built-in microphone',       value: 49.00 },
  { id: 'prd-106', name: 'Monitor 27"',            description: '27-inch IPS display, 144Hz refresh rate',     value: 320.00 },
  { id: 'prd-107', name: 'Noise Cancelling Headphones', description: 'Over-ear ANC headphones, 30hr battery', value: 120.00 },
  { id: 'prd-108', name: 'Desk Lamp',              description: 'LED desk lamp with USB charging port',        value: 22.00 },
  { id: 'prd-109', name: 'External SSD 1TB',       description: 'Portable SSD, USB-C, 1050MB/s read speed',   value: 95.00 },
  { id: 'prd-110', name: 'HDMI Cable 2m',          description: '4K HDMI 2.0 cable, gold-plated connectors',  value: 9.99  },
  { id: 'prd-111', name: 'Ergonomic Chair',        description: 'Mesh back office chair with lumbar support',  value: 250.00 },
  { id: 'prd-112', name: 'Mousepad XL',            description: 'Extended gaming mousepad, 900x400mm',         value: 15.00 },
  { id: 'prd-113', name: 'Laptop Bag',             description: '15.6" waterproof backpack with USB port',     value: 40.00 },
  { id: 'prd-114', name: 'Smart Power Strip',      description: '6-outlet strip with surge protection & USB',  value: 28.00 },
  { id: 'prd-115', name: 'Cable Management Kit',   description: 'Velcro ties, clips and cable sleeves set',    value: 12.00 },
  { id: 'prd-116', name: 'Wireless Charger',       description: '15W Qi fast wireless charging pad',           value: 19.99 },
  { id: 'prd-117', name: 'Mini PC',                description: 'Intel N100, 8GB RAM, 256GB SSD mini desktop', value: 180.00 },
  { id: 'prd-118', name: 'Thermal Paste',          description: 'High-performance CPU thermal compound 4g',    value: 7.50  },
  { id: 'prd-119', name: 'Ethernet Cable 5m',      description: 'Cat6 flat ethernet cable, 1Gbps',             value: 8.00  },
  { id: 'prd-120', name: 'Screen Cleaning Kit',    description: 'Microfiber cloth + spray solution for screens', value: 6.00 },
];

async function seed() {
  await client.connect();
  console.log('✅ Connected to Redis\n');

  for (const p of products) {
    const key   = `student-app:item:${p.id}`;
    const value = JSON.stringify({ ...p, createdAt: new Date().toISOString() });
    await client.set(key, value);
    console.log(`  ➕ Saved: ${p.id} — ${p.name}`);
  }

  console.log(`\n🎉 Done! ${products.length} products added to Redis.`);
  await client.quit();
}

seed().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});