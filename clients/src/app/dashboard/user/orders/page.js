'use client';
import { useEffect, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, btnGhost } from '@/components/DashboardShell';

export default function MyOrders() {
  const [orders, setOrders] = useState([]); const [error, setError] = useState(''); const [busy, setBusy] = useState('');
  async function load() { try { setOrders(await api.get('/api/orders/my')); } catch (e) { setError(e.message); } }
  useEffect(() => { load(); }, []);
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
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[720px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th className={th}>Product</th><th className={th}>Vendor</th><th className={th}>Qty</th><th className={th}>Total</th><th className={th}>Date</th><th className={th}>Status</th><th className={th}>Action</th></tr></thead>
        <tbody>{orders.map(o => (
          <tr key={o.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><div className="flex items-center gap-3">{o.productImage ? <img src={o.productImage} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="w-10 h-10 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{o.productName?.[0]}</span>}<span className="font-semibold">{o.productName}</span></div></td>
            <td className={td}>{o.vendorName}</td><td className={td}>{o.quantity}</td><td className={td}>{formatPrice(o.totalAmount)}</td><td className={td}>{formatDate(o.createdAt)}</td>
            <td className={td}><Badge status={o.status} /></td>
            <td className={td}>{['pending', 'accepted'].includes(o.status) ? <button disabled={busy === o.id} onClick={() => cancel(o.id)} className={btnGhost}>{busy === o.id ? '…' : 'Cancel'}</button> : '—'}</td>
          </tr>))}</tbody></table>
      </div>}
    </div>
  );
}
