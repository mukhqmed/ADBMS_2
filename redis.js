const { createClient } = require('redis');

let client;

async function connect() {
  client = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  });

  client.on('error', (err) => console.error('Redis Client Error:', err));
  client.on('connect', () => console.log('✅ Connected to Redis'));
  client.on('disconnect', () => console.log('❌ Disconnected from Redis'));

  await client.connect();
  return client;
}

function getClient() {
  if (!client) throw new Error('Redis client not initialized. Call connect() first.');
  return client;
}

// Auto-connect on import
connect().catch(console.error);

module.exports = { connect, getClient };
