const { auth } = require('./auth');
const { getDb } = require('./db');
const { ObjectId } = require('mongodb');
function toId(id) { try { return new ObjectId(id); } catch { return id; } }

async function getSessionUser(req) {
  const session = await auth.api.getSession({ headers: req.headers });
  return session?.user || null;
}
async function requireAuth(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
    // Always reload role/premium from DB (source of truth), not just session snapshot
    const db = await getDb();
    const fresh = await db.collection('user').findOne({ _id: toId(user.id) });
    req.user = fresh ? { ...user, role: fresh.role || user.role || 'user', premium: !!fresh.premium, image: fresh.image || user.image, name: fresh.name || user.name, email: fresh.email || user.email } : user;
    req.sessionUser = user;
    next();
  } catch (e) { console.error(e); return res.status(401).json({ success: false, message: 'Invalid session' }); }
}
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'Forbidden: insufficient role' });
    next();
  };
}
async function requirePremium(req, res, next) {
  const db = await getDb();
  const fresh = await db.collection('user').findOne({ _id: toId(req.user.id) });
  if (!fresh?.premium) return res.status(403).json({ success: false, code: 'PREMIUM_REQUIRED', message: 'Vendor Premium is required to create products.' });
  req.user.premium = true;
  next();
}
module.exports = { requireAuth, requireRole, requirePremium, getSessionUser };
