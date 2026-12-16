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
      <div className="grid sm:grid-cols-2 gap-3 mb-4"><input aria-label="Search customer or product" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customer or product" className={inputCls} /><select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)} className={inputCls}><option value="">All statuses</option><option>pending</option><option>accepted</option><option>completed</option><option>cancelled</option></select></div>
      {items.length === 0 ? <EmptyState title="No orders found" text="Try different filters." /> :
      <>
      <div className="space-y-3 md:hidden">
        {items.map(o => (
          <div key={o.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{o.customerName}</p>
                <p className="text-xs text-zinc-500 break-words">{o.customerEmail}</p>
              </div>
              <Badge status={o.status} />
            </div>
            <p className="font-semibold break-words mt-3">{o.productName}</p>
            <p className="text-xs text-zinc-500 mt-1 break-words">{o.vendorName} · Qty {o.quantity} · {formatDate(o.createdAt)}</p>
            <p className="font-black mt-2">{formatPrice(o.totalAmount)}</p>
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto"><table className="w-full min-w-[860px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>Customer</th><th scope="col" className={th}>Product</th><th scope="col" className={th}>Vendor</th><th scope="col" className={th}>Qty</th><th scope="col" className={th}>Total</th><th scope="col" className={th}>Date</th><th scope="col" className={th}>Status</th></tr></thead><tbody>
        {items.map(o => <tr key={o.id} className="border-b border-red-50 last:border-0"><td className={td}>{o.customerName}<p className="text-xs text-zinc-500">{o.customerEmail}</p></td><td className={td}>{o.productName}</td><td className={td}>{o.vendorName}</td><td className={td}>{o.quantity}</td><td className={td}>{formatPrice(o.totalAmount)}</td><td className={td}>{formatDate(o.createdAt)}</td><td className={td}><Badge status={o.status} /></td></tr>)}
      </tbody></table></div>
      </>}
    </div>
  );
}
