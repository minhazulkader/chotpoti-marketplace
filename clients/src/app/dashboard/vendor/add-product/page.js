'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera } from 'lucide-react';
import { api, uploadImage } from '@/lib/api';
import { PageHeader, inputCls, btnPrimary } from '@/components/DashboardShell';

export default function AddProduct() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'Chotpoti', image: '' });
  const [preview, setPreview] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    setPreview(URL.createObjectURL(f)); setUploading(true); setError('');
    try { const url = await uploadImage(f); setForm(prev => ({ ...prev, image: url })); } catch (err) { setError(err.message); setPreview(''); } finally { setUploading(false); }
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { await api.post('/api/products', { ...form, price: Number(form.price) }); router.push('/dashboard/vendor/products'); }
    catch (err) {
      setError(err.message);
      if (err.message.includes('Premium')) setError('Premium is required to create products. Activate Premium first.');
    } finally { setBusy(false); }
  }
  return (
    <div className="max-w-xl">
      <PageHeader title="Add Product" subtitle="New products are pending until an admin approves them. Premium required." />
      <form onSubmit={submit} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          {preview ? <img src={preview} alt="" className="w-20 h-20 rounded-2xl object-cover" /> : <span className="w-20 h-20 rounded-2xl bg-red-100 dark:bg-red-950 grid place-items-center text-red-600"><Camera /></span>}
          <div><input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" id="prod-img" /><label htmlFor="prod-img" className="text-sm font-bold text-red-600 cursor-pointer">{uploading ? 'Uploading…' : 'Upload product image'}</label><p className="text-xs text-zinc-400 mt-1">Via ImgBB · max 5MB</p></div>
        </div>
        <input required value={form.name} onChange={set('name')} placeholder="Product name" className={inputCls} />
        <textarea required value={form.description} onChange={set('description')} placeholder="Description — ingredients, spice level, portion size…" className={inputCls} rows={4} />
        <div className="grid grid-cols-2 gap-3">
          <input required type="number" min="1" step="1" value={form.price} onChange={set('price')} placeholder="Price (৳)" className={inputCls} />
          <select value={form.category} onChange={set('category')} className={inputCls}><option>Chotpoti</option><option>Fuska</option></select>
        </div>
        {error && <p className="text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-3 py-2">{error} {error.includes('Premium') && <Link href="/dashboard/vendor/premium" className="font-bold underline">Go to Premium</Link>}</p>}
        <button disabled={busy || uploading} className={btnPrimary}>{busy ? 'Adding…' : 'Add product'}</button>
      </form>
    </div>
  );
}
