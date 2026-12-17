'use client';
import { useEffect, useRef, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, btnGhost } from '@/components/DashboardShell';

export default function MyOrders() {
  const [orders, setOrders] = useState([]); const [error, setError] = useState(''); const [busy, setBusy] = useState('');
  const pollInFlightRef = useRef(false); const mountedRef = useRef(false);
  // silent=true is used by background polling: it skips overlapping requests,
  // never raises the error banner, and keeps the last good data on failure.
  async function load(silent = false) {
    if (silent && pollInFlightRef.current) return;
    pollInFlightRef.current = true;
    try { const data = await api.get('/api/orders/my'); if (mountedRef.current) setOrders(data); }
    catch (e) { if (!silent && mountedRef.current) setError(e.message); }
    finally { pollInFlightRef.current = false; }
  }
  useEffect(() => {
    mountedRef.current = true;
    load();
    let intervalId = null;
    const startPolling = () => {
      if (intervalId) return;
      intervalId = setInterval(() => { if (!document.hidden) load(true); }, 5000);
    };
    const stopPolling = () => { if (intervalId) { clearInterval(intervalId); intervalId = null; } };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') { load(true); startPolling(); }
      else stopPolling();
    };
    startPolling();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { mountedRef.current = false; stopPolling(); document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, []);
  async function cancel(id) {
    if (!confirm('Cancel this order?')) return;
    setBusy(id);
    try { await api.patch(`/api/orders/${id}/cancel`, {}); load(); } catch (e) { alert(e.message); } finally { setBusy(''); }
  }
  return (
    <div>
      <PageHeader title="My Orders" subtitle="Orders you have placed. Demo payment — pay on delivery." />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {orders.length === 0 ? <EmptyState title="No orders yet" text="When you order chotpoti or fuska, it will appear here." /> :
      <>
      <div className="space-y-3 md:hidden">
        {orders.map(o => (
          <div key={o.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              {o.productImage ? <img src={o.productImage} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" /> : <span className="w-12 h-12 shrink-0 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{o.productName?.[0]}</span>}
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{o.productName}</p>
                <p className="text-xs text-zinc-500 mt-0.5 break-words">{o.vendorName}</p>
              </div>
              <Badge status={o.status} />
            </div>
            <p className="text-xs text-zinc-500 mt-3">Qty {o.quantity} · {formatDate(o.createdAt)}</p>
            <div className="flex items-center justify-between mt-2">
              <span className="font-black">{formatPrice(o.totalAmount)}</span>
              {['pending', 'accepted'].includes(o.status) && <button type="button" disabled={busy === o.id} aria-label={`Cancel order for ${o.productName}`} onClick={() => cancel(o.id)} className={`${btnGhost} px-4`}>{busy === o.id ? '…' : 'Cancel'}</button>}
            </div>
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[720px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>Product</th><th scope="col" className={th}>Vendor</th><th scope="col" className={th}>Qty</th><th scope="col" className={th}>Total</th><th scope="col" className={th}>Date</th><th scope="col" className={th}>Status</th><th scope="col" className={th}>Action</th></tr></thead>
        <tbody>{orders.map(o => (
          <tr key={o.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><div className="flex items-center gap-3">{o.productImage ? <img src={o.productImage} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="w-10 h-10 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{o.productName?.[0]}</span>}<span className="font-semibold">{o.productName}</span></div></td>
            <td className={td}>{o.vendorName}</td><td className={td}>{o.quantity}</td><td className={td}>{formatPrice(o.totalAmount)}</td><td className={td}>{formatDate(o.createdAt)}</td>
            <td className={td}><Badge status={o.status} /></td>
            <td className={td}>{['pending', 'accepted'].includes(o.status) ? <button disabled={busy === o.id} onClick={() => cancel(o.id)} className={btnGhost}>{busy === o.id ? '…' : 'Cancel'}</button> : '—'}</td>
          </tr>))}</tbody></table>
      </div>
      </>}
    </div>
  );
}
