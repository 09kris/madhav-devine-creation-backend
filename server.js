require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

class WorkerSafeMemoryStore {
  constructor() {
    this.hits = new Map();
    this.windowMs = 0;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  async increment(key) {
    const now = Date.now();
    let entry = this.hits.get(key);
    if (!entry || entry.resetTime.getTime() <= now) {
      entry = { totalHits: 0, resetTime: new Date(now + this.windowMs) };
    }
    entry.totalHits++;
    this.hits.set(key, entry);
    return { totalHits: entry.totalHits, resetTime: entry.resetTime };
  }

  async decrement(key) {
    const entry = this.hits.get(key);
    if (entry && entry.totalHits > 0) entry.totalHits--;
  }

  async resetKey(key) {
    this.hits.delete(key);
  }

  async resetAll() {
    this.hits.clear();
  }
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  store: new WorkerSafeMemoryStore()
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/subcategories', require('./routes/subcategory.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/seo', require('./routes/seo.routes'));

app.get('/', (req, res) => res.json({
  status: 'ok',
  service: 'MadhavDevineCreation Backend',
  health: '/api/health'
}));
app.get('/api/health', (req, res) => res.json({ status: 'ok', shop: 'MadhavDevineCreation' }));

// Initialize DB connection
require('./db');

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
