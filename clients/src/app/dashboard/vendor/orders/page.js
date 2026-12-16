'use client';
import { useEffect, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, btnGhost } from '@/components/DashboardShell';

export default function VendorOrders() {
  const [orders, setOrders] = useState([]); const [filter, setFilter] = useState(''); const [error, setError] = useState('');
  async function load(f = filter) { try { setOrders(await api.get(`/api/vendor/orders${f ? `?status=${f}` : ''}`)); } catch (e) { setError(e.message); } }
  useEffect(() => { load(filter); }, [filter]); // eslint-disable-line
  async function act(id, status) { try { await api.patch(`/api/vendor/orders/${id}/status`, { status }); load(); } catch (e) { alert(e.message); } }
  return (
    <div>
      <PageHeader title="Incoming Orders" subtitle="Orders customers placed for your products." action={<select value={filter} onChange={e => setFilter(e.target.value)} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 rounded-xl px-3 py-2.5 text-sm font-semibold"><option value="">All statuses</option><option>pending</option><option>accepted</option><option>completed</option><option>cancelled</option></select>} />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {orders.length === 0 ? <EmptyState title="No incoming orders" text="Orders for your products will appear here." /> :
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[860px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th className={th}>Customer</th><th className={th}>Product</th><th className={th}>Qty</th><th className={th}>Total</th><th className={th}>Date</th><th className={th}>Status</th><th className={th}>Actions</th></tr></thead>
        <tbody>{orders.map(o => (
          <tr key={o.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><p className="font-semibold">{o.customerName}</p><p className="text-xs text-zinc-500">{o.customerEmail}</p></td>
            <td className={td}><div className="flex items-center gap-2">{o.productImage && <img src={o.productImage} alt="" className="w-9 h-9 rounded-lg object-cover" />}{o.productName}</div></td>
            <td className={td}>{o.quantity}</td><td className={td}>{formatPrice(o.totalAmount)}</td><td className={td}>{formatDate(o.createdAt)}</td><td className={td}><Badge status={o.status} /></td>
            <td className={td}><div className="flex flex-wrap gap-1.5">
              {o.status === 'pending' && <><button onClick={() => act(o.id, 'accepted')} className={btnGhost}>Accept</button><button onClick={() => act(o.id, 'cancelled')} className="text-sm font-bold text-red-600 px-2">Cancel</button></>}
              {o.status === 'accepted' && <><button onClick={() => act(o.id, 'completed')} className={btnGhost}>Mark completed</button><button onClick={() => act(o.id, 'cancelled')} className="text-sm font-bold text-red-600 px-2">Cancel</button></>}
              {['completed', 'cancelled'].includes(o.status) && '—'}
            </div></td>
          </tr>))}</tbody></table>
      </div>}
    </div>
  );
}
