const { Pool } = require('pg');

const isCloudflareWorker =
  typeof navigator === 'object' &&
  navigator !== null &&
  navigator.userAgent === 'Cloudflare-Workers';

if (isCloudflareWorker) {
  module.exports = {
    async query(text, values) {
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: true
      });
      try {
        return await pool.query(text, values);
      } finally {
        await pool.end();
      }
    }
  };
  return;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.connect((err, client, release) => {
  if (err) { console.error('DB connection error:', err.message); return; }
  release();
  console.log('PostgreSQL connected via Supabase');
});

module.exports = pool;
