// In production this is the site's own origin, so calls go through the
// Netlify /api/* proxy to the Express backend (same-origin cookies).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(json.message || 'Request failed');
  return json.data;
}
export const api = {
  get: (p) => apiFetch(p),
  post: (p, body) => apiFetch(p, { method: 'POST', body: JSON.stringify(body || {}) }),
  put: (p, body) => apiFetch(p, { method: 'PUT', body: JSON.stringify(body || {}) }),
  patch: (p, body) => apiFetch(p, { method: 'PATCH', body: JSON.stringify(body || {}) }),
  del: (p) => apiFetch(p, { method: 'DELETE' }),
};
export async function uploadImage(file) {
  const fd = new FormData(); fd.append('image', file);
  const res = await fetch(`${API_URL}/api/upload/image`, { method: 'POST', credentials: 'include', body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) throw new Error(json.message || 'Image upload failed');
  return json.data.url;
}
export const formatPrice = (n) => `৳${Number(n || 0).toLocaleString()}`;
export const formatDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
export const statusStyles = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  accepted: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  cancelled: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
};
export function Badge({ status }) {
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusStyles[status] || 'bg-zinc-200 text-zinc-700'}`}>{status}</span>;
}
