require('./env');
const { MongoClient } = require('mongodb');
const { assertEnv } = require('./env');

// One reusable MongoClient singleton for the whole process (Better Auth + APIs).
// Cached promise is reused across requests; never closed per-request.
function getClientSync() {
  if (!global.__mongoClient) {
    assertEnv();
    global.__mongoClient = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 10 });
  }
  return global.__mongoClient;
}
function getDbName() {
  if (process.env.MONGODB_DB_NAME) return process.env.MONGODB_DB_NAME;
  try {
    const name = new URL(process.env.MONGODB_URI).pathname.replace('/', '');
    if (name) return name;
  } catch { /* fall through */ }
  return 'chotpoti';
}
function getClientPromise() {
  if (!global.__mongoClientPromise) {
    global.__mongoClientPromise = getClientSync().connect();
  }
  return global.__mongoClientPromise;
}
async function getDb() {
  const client = await getClientPromise();
  return client.db(getDbName());
}
async function getClient() { return await getClientPromise(); }
module.exports = { getDb, getClient, getClientPromise, getClientSync, getDbName };
