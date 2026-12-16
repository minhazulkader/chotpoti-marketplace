'use client';
import { useEffect, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, btnPrimary, btnGhost } from '@/components/DashboardShell';

export default function Approvals() {
  const [items, setItems] = useState([]); const [tab, setTab] = useState('pending'); const [error, setError] = useState(''); const [busy, setBusy] = useState('');
  async function load(t = tab) { try { setItems(await api.get(`/api/admin/products?status=${t}`)); } catch (e) { setError(e.message); } }
  useEffect(() => { load(tab); }, [tab]); // eslint-disable-line
  async function act(id, status) { setBusy(id); try { await api.patch(`/api/admin/products/${id}/status`, { status }); load(); } catch (e) { alert(e.message); } finally { setBusy(''); } }
  const tabs = [{ v: 'pending', l: 'Pending' }, { v: 'approved', l: 'Approved' }, { v: 'rejected', l: 'Rejected' }];
  return (
    <div>
      <PageHeader title="Product Approvals" subtitle="Only approved products appear in the public marketplace." action={<div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter products by approval status">{tabs.map(t => <button type="button" role="tab" aria-selected={tab === t.v} key={t.v} onClick={() => setTab(t.v)} className={`inline-flex min-h-11 items-center px-4 py-2 rounded-full text-sm font-bold ${tab === t.v ? 'bg-red-600 text-white' : 'bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900'}`}>{t.l}</button>)}</div>} />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {items.length === 0 ? <EmptyState title={`No ${tab} products`} text="Products will appear here when vendors submit them." /> :
      <div className="grid md:grid-cols-2 gap-4">{items.map(p => (
        <div key={p.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-5 flex gap-4">
          {p.image ? <img src={p.image} alt="" className="w-24 h-24 rounded-xl object-cover shrink-0" /> : <span className="w-24 h-24 rounded-xl bg-gradient-to-br from-red-700 to-orange-500 text-white grid place-items-center font-black text-3xl shrink-0">{p.name?.[0]}</span>}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2"><h3 className="font-black">{p.name}</h3><Badge status={p.status} /></div>
            <p className="text-xs text-zinc-500 mt-0.5">by {p.vendorName} ({p.vendorEmail}) · {formatDate(p.createdAt)}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2 line-clamp-2">{p.description}</p>
            <p className="font-black text-red-700 dark:text-red-400 mt-2">{formatPrice(p.price)} <span className="text-xs font-semibold text-zinc-400">· {p.category}</span></p>
            <div className="flex flex-wrap gap-2 mt-3">
              {p.status !== 'approved' && <button disabled={busy === p.id} onClick={() => act(p.id, 'approved')} className={btnPrimary}>Approve</button>}
              {p.status !== 'rejected' && <button disabled={busy === p.id} onClick={() => act(p.id, 'rejected')} className={btnGhost}>Reject</button>}
              {p.status !== 'pending' && <button disabled={busy === p.id} onClick={() => act(p.id, 'pending')} className={btnGhost}>Move to pending</button>}
            </div>
          </div>
        </div>))}</div>}
    </div>
  );
}
