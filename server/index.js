require('./env'); // must be first: loads server/.env by absolute path before anything reads process.env
const express = require('express');
const cors = require('cors');
const { auth } = require('./auth');
const { toNodeHandler } = require('better-auth/node');
const { getDb } = require('./db');
const routes = require('./routes');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Better Auth handler mounted on Express (auth.api/*) — no Next.js API routes anywhere.
app.use('/api/auth', toNodeHandler(auth));

app.get('/', (req, res) => res.json({ success: true, message: 'Chotpoti & Fuska Marketplace API' }));
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ success: false, message: 'API route not found' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ success: false, message: 'Server error' }); });

const PORT = process.env.PORT || 5000;
(async () => {
  // Better Auth (mounted above) shares this client/DB, but we only start
  // accepting traffic once MongoDB is connected and indexes exist.
  // On failure we exit loudly instead of serving against a dead fallback DB.
  try {
    const db = await getDb();
    await db.collection('payments').createIndex({ stripeCheckoutSessionId: 1 }, { unique: true });
    await db.collection('products').createIndex({ status: 1, createdAt: -1 });
    await db.collection('orders').createIndex({ customerId: 1, createdAt: -1 });
    await db.collection('orders').createIndex({ vendorId: 1, createdAt: -1 });
    console.log('MongoDB connected:', db.databaseName);
  } catch (e) {
    // Do not print the URI or any credential-bearing details.
    console.error(`MongoDB connection failed (${e.code || e.name || 'connection error'}). Check MONGODB_URI in server/.env and Atlas network access (IP allowlist). Exiting.`);
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`Express API on http://localhost:${PORT}`));
})();
