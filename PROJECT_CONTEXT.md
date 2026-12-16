# Chotpoti & Fuska Marketplace — Project Context

> Note on origin: `clients/` and `server/` were empty when this work began, so both were
> scaffolded in the required architecture (Next.js frontend-only + separate Express backend).
> No pre-existing code, `.env`, or credentials were present to preserve.

## Overview
A food marketplace for Chotpoti and Fuska with three roles:
- `user` (customer) — browse approved products, place demo-payment orders, track/cancel them.
- `vendor` — sell products after a one-time lifetime **Premium** payment; manage products & incoming orders.
- `admin` — approve products, view all users/vendors/customers/products/orders/payment records.

New products are `pending` until an admin approves them. Only `approved` products are public/orderable.
Customer orders use **Demo Payment** (pay on delivery) — no real money is taken for food orders.

## Tech stack & architecture
| Layer | Choice |
|---|---|
| Frontend | Next.js 16 (App Router, JavaScript/JSX, Tailwind CSS 4) in `clients/` — **frontend only, zero API routes** |
| Backend | Express 5 in `server/` (`index.js` entry) — **all** APIs live here |
| Auth | Better Auth mounted on Express at `/api/auth/*` via `toNodeHandler(auth)`; email/password + Google (when configured) |
| Database | MongoDB via one cached singleton `MongoClient` (`server/db.js`, global promise cache) shared by Better Auth adapter and API routes |
| Payments (Premium only) | Stripe Checkout (`mode: "payment"`) + backend verification API — **no webhooks anywhere** |
| Images | ImgBB, uploaded server-side from Express (`IMGBB_API_KEY` never leaves the server) |

Frontend calls the Express API with `credentials: 'include'` (`clients/src/lib/api.js`, `auth-client.js` baseURL = `NEXT_PUBLIC_API_URL`).

## Folder structure
```
clients/                Next.js frontend
  src/app/              pages: /, /browse, /products/[id], /login, /signup,
                        /dashboard/{user,vendor,admin}/..., /dashboard/profile
  src/components/       Navbar, Footer, ProductCard, Providers (theme), DashboardShell (one reusable sidebar shell)
  src/lib/              api.js (fetch wrapper, uploadImage, Badge), auth-client.js (Better Auth client → Express)
server/                 Express backend (CommonJS)
  index.js              app entry: CORS, Better Auth handler, routes, indexes, listen
  auth.js               Better Auth + Mongo adapter, role/premium additionalFields, signup hook
  db.js                 singleton MongoClient + cached promise (fixes MongoTopologyClosedError lifecycle)
  middleware.js         requireAuth (reloads role/premium from DB), requireRole, requirePremium
  routes.js             products, orders, admin, Stripe (create + verify), ImgBB upload, stats
PROJECT_CONTEXT.md      this file
```

## Better Auth configuration
- Adapter: `mongodbAdapter` on the same DB/collections Better Auth creates: `user`, `session`, `account`, `verification`.
- Email/password enabled. Google enabled only if `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are set (otherwise server still boots).
- Additional user fields: `role` (string, default `"user"`, client-input allowed but clamped server-side), `premium` (boolean, default `false`, `input: false`), `stripeCustomerId`, `stripeCheckoutSessionId`, `premiumActivatedAt` (all `input: false`).
- **Signup hook** (`databaseHooks.user.create.before`): role is forced to `user` unless it's exactly `user`/`vendor`; `premium` is forced `false`. Admin can **never** self-register.
- Every protected API reloads the user from MongoDB (`requireAuth`), so role/premium changes take effect immediately — no re-login needed.
- User `_id` is a Mongo `ObjectId`; the session exposes it as a hex string, so server code converts with `toId()` before `_id` lookups (this was a real bug found in testing).

## Roles & permissions (enforced on Express, never trusted from the client)
- Products: vendor creates/edits/deletes **own** only; Premium required to create; editing an approved product returns it to `pending`.
- Orders: customer sees/cancels own; vendor sees/acts on orders for own products only (`pending → accepted/cancelled`, `accepted → completed/cancelled`); admin sees all.
- Admin APIs (`/api/admin/*`) require `role: "admin"` verified server-side.
- Order price/total are computed from the MongoDB product document server-side.

## MongoDB collections
- `user`, `session`, `account`, `verification` — Better Auth. `user` fields: `name, email, emailVerified, image, role, premium, stripeCustomerId, stripeCheckoutSessionId, premiumActivatedAt, createdAt, updatedAt`.
- `products`: `name, description, price, category (Chotpoti|Fuska), image, vendorId, vendorName, vendorEmail, status (pending|approved|rejected), createdAt, updatedAt`.
- `orders`: `customerId/Name/Email, productId, vendorId/Name, productName/Image snapshot, category, price, quantity, totalAmount, paymentMethod ("Demo Payment (pay on delivery)"), status (pending|accepted|cancelled|completed), timestamps`.
- `payments`: `userId, userEmail, userName, stripeCheckoutSessionId (unique index), stripePaymentIntentId, priceId, amount, currency, status, createdAt, verifiedAt`.

## API endpoints (Express, base `http://localhost:5000`)
Auth: `ALL /api/auth/*` (Better Auth). Users: `GET/PATCH /api/users/me`.
Products: `GET /api/products` (public, approved only; `search, category, minPrice, maxPrice, sort, page, limit`), `GET /api/products/:id`, `POST /api/products` (vendor+premium), `GET /api/vendor/products`, `PUT/DELETE /api/products/:id` (owner/admin).
Orders: `POST /api/orders`, `GET /api/orders/my`, `PATCH /api/orders/:id/cancel`, `GET /api/vendor/orders`, `PATCH /api/vendor/orders/:id/status`, `GET /api/admin/orders`.
Stripe: `POST /api/stripe/create-checkout-session`, `POST /api/stripe/verify-payment`, `GET /api/stripe/payment-status`.
ImgBB: `POST /api/upload/image` (multipart `image`, ≤5MB, JPG/PNG/WebP/GIF).
Admin: `GET /api/admin/users` (`search, role, premium`), `GET /api/admin/users/:id`, `GET /api/admin/stats`, `GET /api/admin/products`, `PATCH /api/admin/products/:id/status`, `GET /api/admin/payments`.
Dashboard: `GET /api/dashboard/stats` (role-aware).
All responses: `{ success, data }` / `{ success: false, message }`.

## Stripe Premium flow — NO WEBHOOKS
1. Vendor (not premium) opens Premium page → `POST /api/stripe/create-checkout-session`.
   Server creates a Checkout Session: `mode:"payment"`, `line_items:[{price: STRIPE_PRICE_ID, quantity:1}]`,
   `customer_email` = authenticated user's email (auto-filled on Stripe page, receipt email set),
   `metadata:{userId,email,priceId}`, `client_reference_id=userId`,
   success → `/dashboard/vendor/premium/success?session_id={CHECKOUT_SESSION_ID}`, cancel → `.../cancel`.
   Already-premium vendors are rejected (400) before any session is created.
2. After payment Stripe redirects to the success page, which calls `POST /api/stripe/verify-payment` with the `session_id`.
3. Server retrieves the session **from Stripe** and verifies: mode is `payment`, `payment_status === "paid"`,
   metadata userId matches the authenticated user, line item price === `STRIPE_PRICE_ID`, quantity === 1.
4. On success it inserts a `payments` record (unique index on session ID makes retries/concurrent calls idempotent)
   and updates the Better Auth `user` document: `premium: true` (+ Stripe refs, `premiumActivatedAt`).
5. Frontend refetches the session/user — dashboard updates immediately, no re-login. Unpaid/cancelled/expired sessions never activate Premium.
Price ID (server env `STRIPE_PRICE_ID`, default `price_1UnJhtA8H5L1TgZRyfdZkdTU`) is a one-time price; verify in Stripe dashboard it is not recurring.

## ImgBB profile/product images
`POST /api/upload/image` validates MIME + size (multer memory storage, 5MB), forwards to `https://api.imgbb.com/1/upload` with the server-only `IMGBB_API_KEY`, returns `{ url }`. Signup form uploads first (preview/change/remove supported), then passes `image` into Better Auth signup so it persists on the user. The endpoint is intentionally reachable pre-auth for signup; the key is never exposed client-side. Profile Settings can also change the photo later.

## Dashboards
One reusable `DashboardShell` (sidebar + mobile drawer + theme toggle + logout) with role-based nav:
- User: Overview, My Orders, Profile Settings.
- Vendor: Overview, My Products, Add Product, Incoming Orders, Premium Status, Profile Settings.
- Admin: Overview, All Users, All Vendors, All Customers, Product Approvals, All Products, All Orders, Payment Records, Settings, Profile Settings.
Routes: `/dashboard` redirects by role; sections live under `/dashboard/user|vendor|admin/...`. Opening another role's section redirects to your own.

## Environment variables
Server (`server/.env`, from `server/.env.example`): `PORT, NODE_ENV, MONGODB_URI, MONGODB_DB_NAME, BETTER_AUTH_SECRET, BETTER_AUTH_URL, CLIENT_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, STRIPE_SECRET_KEY, STRIPE_PRICE_ID, IMGBB_API_KEY`.
Frontend (`clients/.env.local`, from `.env.local.example`): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (publishable key is currently unused by the Checkout flow but harmless to set).
In production set `CLIENT_URL`/`BETTER_AUTH_URL` to the real origins; cookies switch to `SameSite=None; Secure` when `NODE_ENV=production`.

## Making yourself Admin (manual, MongoDB)
The Better Auth user collection is `user`. In `mongosh` (select the app database first, e.g. `use chotpoti`):
```js
db.user.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```
Verify: `db.user.findOne({ email: "you@example.com" }, { email:1, role:1, premium:1 })`. The change applies on the next request (role is re-read from DB), no restart needed.

## Deployment notes
- Frontend: deploy `clients/` (Vercel works). Backend must run as a long-lived Express process (Render/Railway/Fly/VM) — serverless would change the connection-lifecycle assumptions. Point `NEXT_PUBLIC_API_URL` at the Express origin and set `CLIENT_URL`/`BETTER_AUTH_URL` accordingly.
- MongoDB: one Atlas (or local) URI; the singleton client is created once per process and never closed per-request.
- Configure Google OAuth redirect URI as `<BETTER_AUTH_URL>/api/auth/callback/google` if Google login is enabled.

## Verified vs not verified
Verified by automated E2E against an ephemeral MongoDB (see final report): signup role clamping, premium gating, product pending→approve→public, order pricing/status flow, admin promotion, ImgBB/Stripe missing-key errors, production `next build`.
Not verified (no real credentials available in this environment): live Google OAuth, real Stripe Checkout payment, real ImgBB upload.
