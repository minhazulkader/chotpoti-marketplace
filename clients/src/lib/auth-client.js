import { createAuthClient } from 'better-auth/react';
// Auth server lives on the Express backend — no Next.js API routes.
// In production NEXT_PUBLIC_API_URL is this site's own origin, so auth calls
// go through the Netlify /api/* proxy to Express (same-origin cookies,
// frontend-domain OAuth callback). Locally it points at localhost:5000.
export const authClient = createAuthClient({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, ''),
});
export const { signIn, signUp, signOut, useSession } = authClient;

// OAuth post-login redirects happen on the AUTH server (localhost:5000), so a
// relative callbackURL like "/dashboard" resolves against the BACKEND origin
// and lands on Express's 404 JSON. Always send an absolute URL on the
// FRONTEND origin (validated server-side against trustedOrigins / CLIENT_URL).
export function absoluteCallbackURL(path = '/dashboard') {
  const safe = typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? path : '/dashboard';
  if (typeof window === 'undefined') return safe;
  return `${window.location.origin}${safe}`;
}
export function signInWithGoogle(redirectPath = '/dashboard') {
  return signIn.social({ provider: 'google', callbackURL: absoluteCallbackURL(redirectPath) });
}
