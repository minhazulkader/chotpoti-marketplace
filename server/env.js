const path = require('path');
const fs = require('fs');

// Single, explicit env loading: always server/.env next to this file,
// regardless of the working directory the process was launched from.
// (Previously plain dotenv.config() read ./.env relative to CWD, so launching
// from the repo root injected 0 vars and everything fell back to localhost.)
const envPath = path.join(__dirname, '.env');
require('dotenv').config({ path: envPath, quiet: true });

const REQUIRED = ['MONGODB_URI', 'BETTER_AUTH_SECRET'];
function missingVars(names = REQUIRED) {
  return names.filter((n) => !process.env[n] || !String(process.env[n]).trim());
}
function assertEnv() {
  const missing = missingVars();
  if (missing.length) {
    // Names only — never values.
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
      `Set them in server/.env (see server/.env.example).`
    );
  }
  if (!fs.existsSync(envPath)) {
    console.warn(`[env] Warning: ${envPath} not found; relying on process environment variables.`);
  }
}
module.exports = { envPath, missingVars, assertEnv, REQUIRED };
