require('./env'); // ensure Stripe/ImgBB keys are loaded even if this module is required directly
const express = require('express');
const { ObjectId } = require('mongodb');
const multer = require('multer');
const Stripe = require('stripe');
const { getDb } = require('./db');
const { requireAuth, requireRole, requirePremium } = require('./middleware');

const router = express.Router();
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
const PRICE_ID = process.env.STRIPE_PRICE_ID || 'price_1UnJhtA8H5L1TgZRyfdZkdTU';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const fail = (res, status, message, extra = {}) => res.status(status).json({ success: false, message, ...extra });
const toId = (id) => { try { return new ObjectId(id); } catch { return id; } };
function publicUser(u) { if (!u) return null; const { _id, password, tokens, ...rest } = u; return { id: String(_id), ...rest, _id: undefined, createdAt: u.createdAt }; }

// ---------- ImgBB ----------
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
// Public so signup (pre-auth) can upload a profile photo; validated + size-limited. Key stays server-side.
router.post('/upload/image', (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) return fail(res, 400, err.code === 'LIMIT_FILE_SIZE' ? 'Image must be under 5MB' : 'Upload failed');
    if (!req.file) return fail(res, 400, 'No image provided');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(req.file.mimetype)) return fail(res, 400, 'Only JPG, PNG, WebP or GIF images are allowed');
    if (!process.env.IMGBB_API_KEY) return fail(res, 503, 'Image hosting is not configured (IMGBB_API_KEY missing on server)');
    try {
      const form = new FormData();
      form.append('image', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname || 'image');
      const r = await fetch(`https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`, { method: 'POST', body: form });
      const j = await r.json();
      if (!r.ok || !j.success) return fail(res, 502, j.error?.message || 'ImgBB upload failed');
      ok(res, { url: j.data.url, displayUrl: j.data.display_url, thumb: j.data.thumb?.url });
    } catch (e) { console.error(e); fail(res, 502, 'Image upload failed'); }
  });
});

// ---------- Profile / me ----------
router.get('/users/me', requireAuth, async (req, res) => {
  const db = await getDb(); const u = await db.collection('user').findOne({ _id: toId(req.user.id) });
  ok(res, publicUser(u || req.user));
});
router.patch('/users/me', requireAuth, async (req, res) => {
  const db = await getDb();
  const patch = {};
  if (typeof req.body.name === 'string' && req.body.name.trim()) patch.name = req.body.name.trim();
  if (typeof req.body.image === 'string') patch.image = req.body.image;
  // role & premium are intentionally NOT updatable here
  patch.updatedAt = new Date();
  await db.collection('user').updateOne({ _id: toId(req.user.id) }, { $set: patch });
  const u = await db.collection('user').findOne({ _id: toId(req.user.id) });
  ok(res, publicUser(u));
});

// ---------- Products ----------
router.get('/products', async (req, res) => {
  const db = await getDb();
  const { search = '', category = '', minPrice, maxPrice, sort = 'newest', page = 1, limit = 12 } = req.query;
  const q = { status: 'approved' };
  if (search) q.name = { $regex: search, $options: 'i' };
  if (category) q.category = category;
  if (minPrice || maxPrice) { q.price = {}; if (minPrice) q.price.$gte = Number(minPrice); if (maxPrice) q.price.$lte = Number(maxPrice); }
  const sortObj = sort === 'price-low' ? { price: 1 } : sort === 'price-high' ? { price: -1 } : { createdAt: -1 };
  const total = await db.collection('products').countDocuments(q);
  const items = await db.collection('products').find(q).sort(sortObj).skip((Number(page) - 1) * Number(limit)).limit(Number(limit)).toArray();
  ok(res, { items: items.map(p => ({ ...p, id: String(p._id) })), total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});
router.get('/products/:id', async (req, res) => {
  const db = await getDb();
  const p = await db.collection('products').findOne({ _id: toId(req.params.id) });
  if (!p) return fail(res, 404, 'Product not found');
  if (p.status !== 'approved') {
    // only owner/admin may view non-approved
    let viewer = null; try { const { auth } = require('./auth'); const s = await auth.api.getSession({ headers: req.headers }); viewer = s?.user; } catch {}
    if (!viewer || (String(p.vendorId) !== String(viewer.id) && viewer.role !== 'admin')) return fail(res, 404, 'Product not found');
  }
  ok(res, { ...p, id: String(p._id) });
});
// Vendor creates (Premium enforced server-side)
router.post('/products', requireAuth, requireRole('vendor'), requirePremium, async (req, res) => {
  const db = await getDb();
  const { name, description, price, category, image } = req.body;
  if (!name || !description || price == null || !['Chotpoti', 'Fuska'].includes(category)) return fail(res, 400, 'Name, description, valid price and category (Chotpoti/Fuska) are required');
  const doc = { name: String(name).trim(), description: String(description), price: Number(price), category, image: image || '', vendorId: req.user.id, vendorName: req.user.name, vendorEmail: req.user.email, status: 'pending', createdAt: new Date(), updatedAt: new Date() };
  const r = await db.collection('products').insertOne(doc);
  ok(res, { ...doc, id: String(r.insertedId) }, 201);
});
router.get('/vendor/products', requireAuth, requireRole('vendor'), async (req, res) => {
  const db = await getDb();
  const items = await db.collection('products').find({ vendorId: req.user.id }).sort({ createdAt: -1 }).toArray();
  ok(res, items.map(p => ({ ...p, id: String(p._id) })));
});
router.put('/products/:id', requireAuth, async (req, res) => {
  const db = await getDb();
  const p = await db.collection('products').findOne({ _id: toId(req.params.id) });
  if (!p) return fail(res, 404, 'Product not found');
  if (req.user.role !== 'admin' && String(p.vendorId) !== String(req.user.id)) return fail(res, 403, 'You can only edit your own products');
  const patch = { updatedAt: new Date() };
  ['name', 'description', 'image'].forEach(k => { if (req.body[k] !== undefined) patch[k] = req.body[k]; });
  if (req.body.price !== undefined) patch.price = Number(req.body.price);
  if (req.body.category && ['Chotpoti', 'Fuska'].includes(req.body.category)) patch.category = req.body.category;
  // Editing an approved product sends it back for re-approval
  if (p.status === 'approved') patch.status = 'pending';
  await db.collection('products').updateOne({ _id: p._id }, { $set: patch });
  ok(res, { message: 'Product updated' });
});
router.delete('/products/:id', requireAuth, async (req, res) => {
  const db = await getDb();
  const p = await db.collection('products').findOne({ _id: toId(req.params.id) });
  if (!p) return fail(res, 404, 'Product not found');
  if (req.user.role !== 'admin' && String(p.vendorId) !== String(req.user.id)) return fail(res, 403, 'You can only delete your own products');
  await db.collection('products').deleteOne({ _id: p._id });
  ok(res, { message: 'Product deleted' });
});

// ---------- Admin: products ----------
router.get('/admin/products', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  const q = {}; if (req.query.status) q.status = req.query.status; if (req.query.search) q.name = { $regex: req.query.search, $options: 'i' };
  const items = await db.collection('products').find(q).sort({ createdAt: -1 }).toArray();
  ok(res, items.map(p => ({ ...p, id: String(p._id) })));
});
router.patch('/admin/products/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  if (!['approved', 'rejected', 'pending'].includes(req.body.status)) return fail(res, 400, 'Invalid status');
  await db.collection('products').updateOne({ _id: toId(req.params.id) }, { $set: { status: req.body.status, updatedAt: new Date() } });
  ok(res, { message: `Product ${req.body.status}` });
});

// ---------- Orders ----------
router.post('/orders', requireAuth, async (req, res) => {
  const db = await getDb();
  const { productId, quantity } = req.body;
  const qty = Math.max(1, parseInt(quantity) || 1);
  const product = await db.collection('products').findOne({ _id: toId(productId) });
  if (!product || product.status !== 'approved') return fail(res, 404, 'Product not found or not available');
  // Price/total computed server-side from DB — never trust frontend
  const doc = {
    customerId: req.user.id, customerName: req.user.name, customerEmail: req.user.email,
    productId: String(product._id), vendorId: product.vendorId, vendorName: product.vendorName,
    productName: product.name, productImage: product.image, category: product.category,
    price: product.price, quantity: qty, totalAmount: product.price * qty,
    paymentMethod: 'Demo Payment (pay on delivery)', status: 'pending', createdAt: new Date(), updatedAt: new Date(),
  };
  const r = await db.collection('orders').insertOne(doc);
  ok(res, { ...doc, id: String(r.insertedId) }, 201);
});
router.get('/orders/my', requireAuth, async (req, res) => {
  const db = await getDb();
  const items = await db.collection('orders').find({ customerId: req.user.id }).sort({ createdAt: -1 }).toArray();
  ok(res, items.map(o => ({ ...o, id: String(o._id) })));
});
router.patch('/orders/:id/cancel', requireAuth, async (req, res) => {
  const db = await getDb();
  const o = await db.collection('orders').findOne({ _id: toId(req.params.id) });
  if (!o) return fail(res, 404, 'Order not found');
  if (String(o.customerId) !== String(req.user.id) && req.user.role !== 'admin') return fail(res, 403, 'You can only cancel your own orders');
  if (!['pending', 'accepted'].includes(o.status)) return fail(res, 400, `Cannot cancel an order with status "${o.status}"`);
  await db.collection('orders').updateOne({ _id: o._id }, { $set: { status: 'cancelled', updatedAt: new Date() } });
  ok(res, { message: 'Order cancelled' });
});
router.get('/vendor/orders', requireAuth, requireRole('vendor'), async (req, res) => {
  const db = await getDb();
  const q = { vendorId: req.user.id }; if (req.query.status) q.status = req.query.status;
  const items = await db.collection('orders').find(q).sort({ createdAt: -1 }).toArray();
  ok(res, items.map(o => ({ ...o, id: String(o._id) })));
});
router.patch('/vendor/orders/:id/status', requireAuth, requireRole('vendor'), async (req, res) => {
  const db = await getDb();
  const transitions = { pending: ['accepted', 'cancelled'], accepted: ['completed', 'cancelled'], cancelled: [], completed: [] };
  const o = await db.collection('orders').findOne({ _id: toId(req.params.id) });
  if (!o) return fail(res, 404, 'Order not found');
  if (String(o.vendorId) !== String(req.user.id)) return fail(res, 403, 'You can only manage orders for your own products');
  if (!transitions[o.status]?.includes(req.body.status)) return fail(res, 400, `Cannot move order from "${o.status}" to "${req.body.status}"`);
  await db.collection('orders').updateOne({ _id: o._id }, { $set: { status: req.body.status, updatedAt: new Date() } });
  ok(res, { message: `Order ${req.body.status}` });
});
router.get('/admin/orders', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  const q = {}; if (req.query.status) q.status = req.query.status;
  if (req.query.search) q.$or = [{ productName: { $regex: req.query.search, $options: 'i' } }, { customerName: { $regex: req.query.search, $options: 'i' } }, { customerEmail: { $regex: req.query.search, $options: 'i' } }];
  const items = await db.collection('orders').find(q).sort({ createdAt: -1 }).toArray();
  ok(res, items.map(o => ({ ...o, id: String(o._id) })));
});

// ---------- Stripe: NO WEBHOOKS — backend verification only ----------
router.post('/stripe/create-checkout-session', requireAuth, requireRole('vendor'), async (req, res) => {
  const db = await getDb();
  const user = await db.collection('user').findOne({ _id: toId(req.user.id) });
  if (user?.premium) return fail(res, 400, 'Premium is already active for this account');
  if (!stripe) return fail(res, 503, 'Stripe is not configured (STRIPE_SECRET_KEY missing on server)');
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      client_reference_id: String(user._id),
      // Stripe API >= 2026-09-30 removed `payment_method_types`; `allowed_payment_method_types` is its replacement.
      allowed_payment_method_types: ['card'],
      line_items: [{ price: PRICE_ID, quantity: 1 }],
      metadata: { userId: String(user._id), email: user.email, priceId: PRICE_ID },
      success_url: `${CLIENT_URL}/dashboard/vendor/premium/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/dashboard/vendor/premium/cancel`,
      payment_intent_data: { receipt_email: user.email },
    });
    ok(res, { url: session.url, sessionId: session.id });
  } catch (e) {
    // Log the actual Stripe error for diagnosis (type/code/param/message carry no secrets)…
    console.error(`Stripe checkout session create failed: type=${e.type || 'unknown'} code=${e.code || 'n/a'} param=${e.param || 'n/a'} status=${e.statusCode || 'n/a'} message=${e.message}`);
    // …and return a safe, useful message (Stripe's message has no credentials; strip any request-id noise).
    const safeMsg = String(e.message || 'Stripe rejected the request').replace(/\s*\[req_[^\]]+\]\s*/g, '').trim();
    fail(res, 502, `Could not create Stripe Checkout session: ${safeMsg}`);
  }
});

router.post('/stripe/verify-payment', requireAuth, requireRole('vendor'), async (req, res) => {
  if (!stripe) return fail(res, 503, 'Stripe is not configured');
  const { sessionId } = req.body;
  if (!sessionId) return fail(res, 400, 'sessionId is required');
  const db = await getDb();
  // Idempotency: same session already recorded?
  const existing = await db.collection('payments').findOne({ stripeCheckoutSessionId: sessionId });
  if (existing && existing.status === 'paid') {
    const u = await db.collection('user').findOne({ _id: toId(req.user.id) });
    return ok(res, { alreadyVerified: true, premium: !!u?.premium, payment: existing });
  }
  let session;
  try { session = await stripe.checkout.sessions.retrieve(sessionId); } catch { return fail(res, 404, 'Checkout session not found in Stripe'); }
  // Verify against Stripe itself — never trust frontend
  if (session.mode !== 'payment') return fail(res, 400, 'Invalid checkout mode');
  if (session.payment_status !== 'paid') return fail(res, 400, 'Payment is not completed', { paymentStatus: session.payment_status });
  if (!session.metadata?.userId || String(session.metadata.userId) !== String(req.user.id)) return fail(res, 403, 'Checkout session does not belong to this user');
  const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 10 });
  const item = lineItems.data?.[0];
  if (!item || item.price?.id !== PRICE_ID || Number(item.quantity) !== 1) return fail(res, 400, 'Line item does not match the expected Premium price/quantity');
  const user = await db.collection('user').findOne({ _id: toId(req.user.id) });
  if (!user) return fail(res, 404, 'User not found');
  if (user.premium) return ok(res, { alreadyVerified: true, premium: true });
  const paymentDoc = {
    userId: String(user._id), userEmail: user.email, userName: user.name,
    stripeCheckoutSessionId: session.id, stripePaymentIntentId: session.payment_intent || null,
    priceId: PRICE_ID, amount: (session.amount_total ?? item.amount_total ?? 0) / 100, currency: session.currency || 'usd',
    status: 'paid', createdAt: new Date(session.created * 1000), verifiedAt: new Date(),
  };
  // Unique index on stripeCheckoutSessionId makes duplicate/concurrent calls safe
  try { await db.collection('payments').insertOne(paymentDoc); }
  catch (e) { if (e.code !== 11000) throw e; /* duplicate: another request already recorded it */ }
  await db.collection('user').updateOne({ _id: user._id }, { $set: { premium: true, stripeCheckoutSessionId: session.id, stripeCustomerId: session.customer || null, premiumActivatedAt: new Date(), updatedAt: new Date() } });
  ok(res, { verified: true, premium: true, payment: paymentDoc });
});

router.get('/stripe/payment-status', requireAuth, async (req, res) => {
  const db = await getDb();
  const u = await db.collection('user').findOne({ _id: toId(req.user.id) });
  const payments = await db.collection('payments').find({ userId: String(req.user.id) }).sort({ createdAt: -1 }).toArray();
  ok(res, { premium: !!u?.premium, payments });
});
router.get('/admin/payments', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  const items = await db.collection('payments').find({}).sort({ createdAt: -1 }).toArray();
  // enrich with user premium status
  const ids = [...new Set(items.map(p => p.userId))];
  const users = await db.collection('user').find({ _id: { $in: ids.map(toId) } }).toArray();
  const map = Object.fromEntries(users.map(u => [String(u._id), u]));
  ok(res, items.map(p => ({ ...p, id: String(p._id), premiumActive: !!map[p.userId]?.premium, vendorName: map[p.userId]?.name || p.userName })));
});

// ---------- Admin: users & stats ----------
router.get('/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  const { search = '', role = '', premium = '' } = req.query;
  const q = {};
  if (role) q.role = role;
  if (premium === 'true') q.premium = true; if (premium === 'false') q.premium = { $ne: true };
  if (search) q.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
  const items = await db.collection('user').find(q).sort({ createdAt: -1 }).toArray();
  ok(res, items.map(u => { const { password, ...safe } = u; return { ...safe, id: String(u._id) }; }));
});
router.get('/admin/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  const u = await db.collection('user').findOne({ _id: toId(req.params.id) });
  if (!u) return fail(res, 404, 'User not found');
  const { password, ...safe } = u;
  const productCount = await db.collection('products').countDocuments({ vendorId: String(u._id) });
  const orderCount = await db.collection('orders').countDocuments({ $or: [{ customerId: String(u._id) }, { vendorId: String(u._id) }] });
  ok(res, { ...safe, id: String(u._id), productCount, orderCount });
});
router.get('/admin/stats', requireAuth, requireRole('admin'), async (req, res) => {
  const db = await getDb();
  const [users, vendors, customers, premiumVendors, products, pendingProducts, orders, pendingOrders, completedOrders] = await Promise.all([
    db.collection('user').countDocuments({}), db.collection('user').countDocuments({ role: 'vendor' }),
    db.collection('user').countDocuments({ role: 'user' }), db.collection('user').countDocuments({ role: 'vendor', premium: true }),
    db.collection('products').countDocuments({}), db.collection('products').countDocuments({ status: 'pending' }),
    db.collection('orders').countDocuments({}), db.collection('orders').countDocuments({ status: 'pending' }),
    db.collection('orders').countDocuments({ status: 'completed' }),
  ]);
  ok(res, { users, vendors, customers, premiumVendors, products, pendingProducts, orders, pendingOrders, completedOrders });
});
router.get('/dashboard/stats', requireAuth, async (req, res) => {
  const db = await getDb();
  if (req.user.role === 'vendor') {
    const products = await db.collection('products').find({ vendorId: req.user.id }).toArray();
    const orders = await db.collection('orders').find({ vendorId: req.user.id }).toArray();
    return ok(res, { totalProducts: products.length, approved: products.filter(p => p.status === 'approved').length, pending: products.filter(p => p.status === 'pending').length, rejected: products.filter(p => p.status === 'rejected').length, orders: orders.length, pendingOrders: orders.filter(o => o.status === 'pending').length, acceptedOrders: orders.filter(o => o.status === 'accepted').length, cancelledOrders: orders.filter(o => o.status === 'cancelled').length, completedOrders: orders.filter(o => o.status === 'completed').length, premium: !!req.user.premium });
  }
  const orders = await db.collection('orders').find({ customerId: req.user.id }).toArray();
  ok(res, { totalOrders: orders.length, pendingOrders: orders.filter(o => o.status === 'pending').length, acceptedOrders: orders.filter(o => o.status === 'accepted').length, cancelledOrders: orders.filter(o => o.status === 'cancelled').length, completedOrders: orders.filter(o => o.status === 'completed').length });
});

module.exports = router;
