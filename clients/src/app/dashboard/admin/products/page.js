'use client';
import { useEffect, useState } from 'react';
import { api, formatPrice, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, inputCls } from '@/components/DashboardShell';
export default function AdminProducts() {
  const [items, setItems] = useState([]); const [search, setSearch] = useState(''); const [status, setStatus] = useState('');
  async function load() { const q = new URLSearchParams({ search, status }); try { setItems(await api.get(`/api/admin/products?${q}`)); } catch {} }
  useEffect(() => { load(); }, [search, status]); // eslint-disable-line
  return (
    <div>
      <PageHeader title="All Products" subtitle="Every product regardless of approval status." />
      <div className="grid sm:grid-cols-2 gap-3 mb-4"><input aria-label="Search products" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products" className={inputCls} /><select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)} className={inputCls}><option value="">All statuses</option><option>pending</option><option>approved</option><option>rejected</option></select></div>
      {items.length === 0 ? <EmptyState title="No products found" text="Try different filters." /> :
      <>
      <div className="space-y-3 md:hidden">
        {items.map(p => (
          <div key={p.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              {p.image ? <img src={p.image} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" /> : <span className="w-12 h-12 shrink-0 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{p.name?.[0]}</span>}
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{p.name}</p>
                <p className="text-xs text-zinc-500 break-words">{p.vendorName} · {p.vendorEmail}</p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <span className="font-bold">{formatPrice(p.price)}</span>
              <Badge status={p.status} />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto"><table className="w-full min-w-[720px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>Product</th><th scope="col" className={th}>Vendor</th><th scope="col" className={th}>Price</th><th scope="col" className={th}>Status</th></tr></thead><tbody>
        {items.map(p => <tr key={p.id} className="border-b border-red-50 last:border-0"><td className={td}><div className="flex items-center gap-3">{p.image ? <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="w-10 h-10 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{p.name?.[0]}</span>}<span className="font-semibold">{p.name}</span></div></td><td className={td}>{p.vendorName}<p className="text-xs text-zinc-500">{p.vendorEmail}</p></td><td className={td}>{formatPrice(p.price)}</td><td className={td}><Badge status={p.status} /></td></tr>)}
      </tbody></table></div>
      </>}
    </div>
  );
}
