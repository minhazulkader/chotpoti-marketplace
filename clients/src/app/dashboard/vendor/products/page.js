'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Camera } from 'lucide-react';
import { api, formatPrice, Badge, uploadImage, validateImageFile, ACCEPTED_IMAGE_ACCEPT } from '@/lib/api';
import { PageHeader, EmptyState, th, td, btnPrimary, btnGhost, inputCls, Modal } from '@/components/DashboardShell';

export default function VendorProducts() {
  const [items, setItems] = useState([]); const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); const [msg, setMsg] = useState('');
  const [editPreview, setEditPreview] = useState(''); const [editUploading, setEditUploading] = useState(false); const [editError, setEditError] = useState('');
  const editFileRef = useRef(null); const editPreviewRef = useRef('');
  function clearEditPreview() {
    if (editPreviewRef.current.startsWith('blob:')) URL.revokeObjectURL(editPreviewRef.current);
    editPreviewRef.current = ''; setEditPreview('');
  }
  function openEdit(p) {
    clearEditPreview(); setEditUploading(false); setEditError('');
    setEditing({ ...p });
  }
  async function onEditFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    const validationError = validateImageFile(f);
    if (validationError) { setEditError(validationError); e.target.value = ''; return; }
    if (editPreviewRef.current.startsWith('blob:')) URL.revokeObjectURL(editPreviewRef.current);
    const localUrl = URL.createObjectURL(f);
    editPreviewRef.current = localUrl; setEditPreview(localUrl);
    setEditUploading(true); setEditError('');
    try { const url = await uploadImage(f); setEditing(prev => prev ? { ...prev, image: url } : prev); }
    catch (err) { setEditError(err.message || 'Image upload failed. Please try again.'); clearEditPreview(); }
    finally { setEditUploading(false); }
  }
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
      <>
      <div className="space-y-3 md:hidden">
        {items.map(p => (
          <div key={p.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              {p.image ? <img src={p.image} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" /> : <span className="w-12 h-12 shrink-0 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{p.name?.[0]}</span>}
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{p.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{p.category}</p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <span className="font-bold">{formatPrice(p.price)}</span>
              <Badge status={p.status} />
            </div>
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => openEdit(p)} className={`${btnGhost} flex-1`}>Edit</button>
              <button type="button" aria-label={`Delete ${p.name}`} onClick={() => del(p.id)} className="min-h-11 inline-flex items-center text-sm font-bold text-red-600 px-3">Delete</button>
            </div>
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[720px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>Product</th><th scope="col" className={th}>Category</th><th scope="col" className={th}>Price</th><th scope="col" className={th}>Status</th><th scope="col" className={th}>Actions</th></tr></thead>
        <tbody>{items.map(p => (
          <tr key={p.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><div className="flex items-center gap-3">{p.image ? <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="w-10 h-10 rounded-lg bg-red-100 grid place-items-center font-black text-red-700">{p.name?.[0]}</span>}<span className="font-semibold">{p.name}</span></div></td>
            <td className={td}>{p.category}</td><td className={td}>{formatPrice(p.price)}</td><td className={td}><Badge status={p.status} /></td>
            <td className={td}><div className="flex gap-2"><button type="button" onClick={() => openEdit(p)} className={btnGhost}>Edit</button><button type="button" aria-label={`Delete ${p.name}`} onClick={() => del(p.id)} className="min-h-11 inline-flex items-center text-sm font-bold text-red-600 px-3">Delete</button></div></td>
          </tr>))}</tbody></table>
      </div>
      </>}

      {editing && <Modal title="Edit product" onClose={() => setEditing(null)}>
        <form onSubmit={saveEdit} className="bg-white dark:bg-[#241010] rounded-2xl p-6 w-full max-w-md space-y-3 mx-auto">
          <h3 className="font-black text-lg">Edit product</h3>
          <div className="flex items-center gap-4">
            {(editPreview || editing.image) ? <img src={editPreview || editing.image} alt={editing.name || 'Product preview'} className="w-20 h-20 rounded-2xl object-cover" /> : <span className="w-20 h-20 rounded-2xl bg-red-100 dark:bg-red-950 grid place-items-center text-red-600"><Camera /></span>}
            <div>
              <input ref={editFileRef} type="file" accept={ACCEPTED_IMAGE_ACCEPT} onChange={onEditFile} className="peer sr-only" id="edit-prod-img" />
              <label htmlFor="edit-prod-img" className="inline-flex min-h-11 items-center text-sm font-bold text-red-600 cursor-pointer rounded peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-red-500 peer-focus-visible:ring-offset-1">{editUploading ? 'Uploading…' : (editPreview || editing.image) ? 'Change image' : 'Upload product image'}</label>
              <p className="text-xs text-zinc-400 mt-1">JPG, PNG or WebP · max 5MB · uploaded via ImgBB</p>
            </div>
          </div>
          {editError && <p role="alert" className="text-sm bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-xl px-3 py-2">{editError}</p>}
          <div>
            <label htmlFor="edit-product-name" className="text-xs font-bold text-zinc-500">Product name</label>
            <input id="edit-product-name" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} className={`${inputCls} mt-1`} required />
          </div>
          <div>
            <label htmlFor="edit-product-description" className="text-xs font-bold text-zinc-500">Description</label>
            <textarea id="edit-product-description" value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} className={`${inputCls} mt-1`} rows={3} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-product-price" className="text-xs font-bold text-zinc-500">Price (৳)</label>
              <input id="edit-product-price" type="number" inputMode="decimal" min="1" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} className={`${inputCls} mt-1`} required />
            </div>
            <div>
              <label htmlFor="edit-product-category" className="text-xs font-bold text-zinc-500">Category</label>
              <select id="edit-product-category" value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} className={`${inputCls} mt-1`}><option>Chotpoti</option><option>Fuska</option></select>
            </div>
          </div>
          <div>
            <label htmlFor="edit-product-image" className="text-xs font-bold text-zinc-500">Image URL (optional)</label>
            <input id="edit-product-image" value={editing.image || ''} onChange={e => { setEditing({ ...editing, image: e.target.value }); if (editPreviewRef.current) clearEditPreview(); }} placeholder="Image URL (optional)" className={`${inputCls} mt-1`} />
          </div>
          <p className="text-xs text-zinc-500">Saving an approved product sends it back to pending for re-approval.</p>
          <div className="flex gap-2 justify-end"><button type="button" onClick={() => setEditing(null)} className={btnGhost}>Cancel</button><button type="submit" disabled={editUploading} className={`${btnPrimary} cursor-pointer disabled:cursor-not-allowed`}>{editUploading ? 'Uploading…' : 'Save changes'}</button></div>
        </form>
      </Modal>}
    </div>
  );
}
