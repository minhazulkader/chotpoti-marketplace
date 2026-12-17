const { betterAuth } = require('better-auth');
const { mongodbAdapter } = require('better-auth/adapters/mongodb');
const { assertEnv } = require('./env');
const { getClientSync, getDbName } = require('./db');

assertEnv();
// Same singleton client + database as every other API (see db.js).
const client = getClientSync();
const db = client.db(getDbName());

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET };
  // Google signups default to role "user" via additionalFields defaultValue below.
}

const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:5000',
  secret: process.env.BETTER_AUTH_SECRET, // required; assertEnv() above fails fast if unset
  trustedOrigins: [process.env.CLIENT_URL || 'http://localhost:3000'],
  // OAuth callback failures redirect to the frontend login page (with ?error=…)
  // instead of Better Auth's default relative /?error=… on the API origin,
  // which previously landed users on the backend root JSON response.
  onAPIError: {
    errorURL: `${(process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/+$/, '')}/login`,
  },
  emailAndPassword: { enabled: true, requireEmailVerification: false },
  socialProviders,
  advanced: {
    cookiePrefix: 'chotpoti',
    // Cross-origin (3000 -> 5000) needs SameSite=None + Secure in prod; Lax in dev.
    defaultCookieAttributes: process.env.NODE_ENV === 'production'
      ? { sameSite: 'none', secure: true }
      : { sameSite: 'lax', secure: false },
  },
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'user', input: true },
      premium: { type: 'boolean', required: false, defaultValue: false, input: false },
      stripeCustomerId: { type: 'string', required: false, input: false },
      stripeCheckoutSessionId: { type: 'string', required: false, input: false },
      premiumActivatedAt: { type: 'date', required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never trust frontend role: only user|vendor allowed at signup. Admin is promoted in MongoDB only.
          const allowed = ['user', 'vendor'];
          const role = allowed.includes(user.role) ? user.role : 'user';
          return { data: { ...user, role, premium: false } };
        },
      },
    },
  },
});
module.exports = { auth, db, client };
