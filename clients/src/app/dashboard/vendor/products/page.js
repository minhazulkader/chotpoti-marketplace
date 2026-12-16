'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, formatPrice, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td, btnPrimary, btnGhost, inputCls } from '@/components/DashboardShell';

export default function VendorProducts() {
  const [items, setItems] = useState([]); const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); const [msg, setMsg] = useState('');
  async function load() { try { setItems(await api.get('/api/vendor/products')); } catch (e) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function del(id) { if (!confirm('Delete this product?')) return; try { await api.del(`/api/products/${id}`); load(); } catch (e) { alert(e.message); } }
  async function saveEdit(e) {
    e.preventDefault(); setMsg('');
    try { await api.put(`/api/products/${editing.id}`, editing); setEditing(null); setMsg('Product updated. If it was approved, it is pending re-approval again.'); load(); } catch (err) { setMsg(err.message); }
  }
  return (
    <div>
      <PageHeader title="My Products" subtitle="New products start as pending until an admin approves them." action={<Link href="/dashboard/vendor/add-product" className={btnPrimary}>Add product</Link>} />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {msg && <p className="mb-4 text-sm bg-orange-50 dark:bg-red-950 rounded-xl px-4 py-3">{msg}</p>}
      {items.length === 0 ? <EmptyState title="No products yet" text="Add your first chotpoti or fuska product." /> :
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[720px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Status</th><th className={th}>Actions</th></tr></thead>
        <tbody>{items.map(p => (
          <tr key={p.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><div className="flex items-center gap-3">{p.image ? <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="w-10 h-10 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{p.name?.[0]}</span>}<span className="font-semibold">{p.name}</span></div></td>
            <td className={td}>{p.category}</td><td className={td}>{formatPrice(p.price)}</td><td className={td}><Badge status={p.status} /></td>
            <td className={td}><div className="flex gap-2"><button onClick={() => setEditing({ ...p })} className={btnGhost}>Edit</button><button onClick={() => del(p.id)} className="text-sm font-bold text-red-600 px-2">Delete</button></div></td>
          </tr>))}</tbody></table>
      </div>}

      {editing && <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" onClick={() => setEditing(null)}>
        <form onSubmit={saveEdit} onClick={e => e.stopPropagation()} className="bg-white dark:bg-[#241010] rounded-2xl p-6 w-full max-w-md space-y-3">
          <h3 className="font-black text-lg">Edit product</h3>
          <input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} className={inputCls} required />
          <textarea value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} className={inputCls} rows={3} required />
          <div className="grid grid-cols-2 gap-3"><input type="number" min="1" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} className={inputCls} required /><select value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} className={inputCls}><option>Chotpoti</option><option>Fuska</option></select></div>
          <input value={editing.image || ''} onChange={e => setEditing({ ...editing, image: e.target.value })} placeholder="Image URL (optional)" className={inputCls} />
          <p className="text-xs text-zinc-500">Saving an approved product sends it back to pending for re-approval.</p>
          <div className="flex gap-2 justify-end"><button type="button" onClick={() => setEditing(null)} className={btnGhost}>Cancel</button><button className={btnPrimary}>Save changes</button></div>
        </form>
      </div>}
    </div>
  );
}
