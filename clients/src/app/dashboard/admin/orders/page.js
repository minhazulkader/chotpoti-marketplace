'use client';
import { useEffect, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, inputCls } from '@/components/DashboardShell';
export default function AdminOrders() {
  const [items, setItems] = useState([]); const [search, setSearch] = useState(''); const [status, setStatus] = useState('');
  async function load() { const q = new URLSearchParams({ search, status }); try { setItems(await api.get(`/api/admin/orders?${q}`)); } catch {} }
  useEffect(() => { load(); }, [search, status]); // eslint-disable-line
  return (
    <div>
      <PageHeader title="All Orders" subtitle="Every marketplace order." />
      <div className="grid sm:grid-cols-2 gap-3 mb-4"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customer or product" className={inputCls} /><select value={status} onChange={e => setStatus(e.target.value)} className={inputCls}><option value="">All statuses</option><option>pending</option><option>accepted</option><option>completed</option><option>cancelled</option></select></div>
      {items.length === 0 ? <EmptyState title="No orders found" text="Try different filters." /> :
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto"><table className="w-full min-w-[860px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th className={th}>Customer</th><th className={th}>Product</th><th className={th}>Vendor</th><th className={th}>Qty</th><th className={th}>Total</th><th className={th}>Date</th><th className={th}>Status</th></tr></thead><tbody>
        {items.map(o => <tr key={o.id} className="border-b border-red-50 last:border-0"><td className={td}>{o.customerName}<p className="text-xs text-zinc-500">{o.customerEmail}</p></td><td className={td}>{o.productName}</td><td className={td}>{o.vendorName}</td><td className={td}>{o.quantity}</td><td className={td}>{formatPrice(o.totalAmount)}</td><td className={td}>{formatDate(o.createdAt)}</td><td className={td}><Badge status={o.status} /></td></tr>)}
      </tbody></table></div>}
    </div>
  );
}
