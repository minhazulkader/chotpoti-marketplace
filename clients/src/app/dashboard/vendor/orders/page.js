'use client';
import { useEffect, useRef, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, btnGhost } from '@/components/DashboardShell';

export default function VendorOrders() {
  const [orders, setOrders] = useState([]); const [filter, setFilter] = useState(''); const [error, setError] = useState('');
  const pollInFlightRef = useRef(false); const mountedRef = useRef(false);
  // silent=true is used by background polling: it skips overlapping requests,
  // never raises the error banner, and keeps the last good data on failure.
  async function load(f = filter, silent = false) {
    if (silent && pollInFlightRef.current) return;
    pollInFlightRef.current = true;
    try { const data = await api.get(`/api/vendor/orders${f ? `?status=${f}` : ''}`); if (mountedRef.current) setOrders(data); }
    catch (e) { if (!silent && mountedRef.current) setError(e.message); }
    finally { pollInFlightRef.current = false; }
  }
  useEffect(() => {
    mountedRef.current = true;
    load(filter);
    let intervalId = null;
    const startPolling = () => {
      if (intervalId) return;
      intervalId = setInterval(() => { if (!document.hidden) load(filter, true); }, 5000);
    };
    const stopPolling = () => { if (intervalId) { clearInterval(intervalId); intervalId = null; } };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') { load(filter, true); startPolling(); }
      else stopPolling();
    };
    startPolling();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { mountedRef.current = false; stopPolling(); document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, [filter]); // eslint-disable-line
  async function act(id, status) { try { await api.patch(`/api/vendor/orders/${id}/status`, { status }); load(); } catch (e) { alert(e.message); } }
  return (
    <div>
      <PageHeader title="Incoming Orders" subtitle="Orders customers placed for your products." action={<select aria-label="Filter orders by status" value={filter} onChange={e => setFilter(e.target.value)} className="min-h-11 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 rounded-xl px-3 py-2.5 text-base sm:text-sm font-semibold"><option value="">All statuses</option><option>pending</option><option>accepted</option><option>completed</option><option>cancelled</option></select>} />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {orders.length === 0 ? <EmptyState title="No incoming orders" text="Orders for your products will appear here." /> :
      <>
      <div className="space-y-3 md:hidden">
        {orders.map(o => (
          <div key={o.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{o.customerName}</p>
                <p className="text-xs text-zinc-500 break-words">{o.customerEmail}</p>
              </div>
              <Badge status={o.status} />
            </div>
            <div className="flex items-center gap-2 mt-3">
              {o.productImage && <img src={o.productImage} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />}
              <p className="font-semibold break-words">{o.productName}</p>
            </div>
            <p className="text-xs text-zinc-500 mt-2">Qty {o.quantity} · {formatDate(o.createdAt)}</p>
            <div className="flex items-center justify-between mt-2">
              <span className="font-black">{formatPrice(o.totalAmount)}</span>
            </div>
            {o.status === 'pending' && <div className="flex gap-2 mt-3"><button type="button" onClick={() => act(o.id, 'accepted')} className={`${btnGhost} flex-1`}>Accept</button><button type="button" aria-label={`Cancel order from ${o.customerName}`} onClick={() => act(o.id, 'cancelled')} className="min-h-11 inline-flex items-center text-sm font-bold text-red-600 px-3">Cancel</button></div>}
            {o.status === 'accepted' && <div className="flex gap-2 mt-3"><button type="button" onClick={() => act(o.id, 'completed')} className={`${btnGhost} flex-1`}>Mark completed</button><button type="button" aria-label={`Cancel order from ${o.customerName}`} onClick={() => act(o.id, 'cancelled')} className="min-h-11 inline-flex items-center text-sm font-bold text-red-600 px-3">Cancel</button></div>}
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[860px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>Customer</th><th scope="col" className={th}>Product</th><th scope="col" className={th}>Qty</th><th scope="col" className={th}>Total</th><th scope="col" className={th}>Date</th><th scope="col" className={th}>Status</th><th scope="col" className={th}>Actions</th></tr></thead>
        <tbody>{orders.map(o => (
          <tr key={o.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><p className="font-semibold">{o.customerName}</p><p className="text-xs text-zinc-500">{o.customerEmail}</p></td>
            <td className={td}><div className="flex items-center gap-2">{o.productImage && <img src={o.productImage} alt="" className="w-9 h-9 rounded-lg object-cover" />}{o.productName}</div></td>
            <td className={td}>{o.quantity}</td><td className={td}>{formatPrice(o.totalAmount)}</td><td className={td}>{formatDate(o.createdAt)}</td><td className={td}><Badge status={o.status} /></td>
            <td className={td}><div className="flex flex-wrap gap-1.5">
              {o.status === 'pending' && <><button type="button" onClick={() => act(o.id, 'accepted')} className={btnGhost}>Accept</button><button type="button" aria-label={`Cancel order from ${o.customerName}`} onClick={() => act(o.id, 'cancelled')} className="min-h-11 inline-flex items-center text-sm font-bold text-red-600 px-3">Cancel</button></>}
              {o.status === 'accepted' && <><button type="button" onClick={() => act(o.id, 'completed')} className={btnGhost}>Mark completed</button><button type="button" aria-label={`Cancel order from ${o.customerName}`} onClick={() => act(o.id, 'cancelled')} className="min-h-11 inline-flex items-center text-sm font-bold text-red-600 px-3">Cancel</button></>}
              {['completed', 'cancelled'].includes(o.status) && '—'}
            </div></td>
          </tr>))}</tbody></table>
      </div>
      </>}
    </div>
  );
}
