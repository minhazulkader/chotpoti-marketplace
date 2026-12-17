'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera } from 'lucide-react';
import { api, uploadImage, validateImageFile, ACCEPTED_IMAGE_ACCEPT } from '@/lib/api';
import { PageHeader, inputCls, btnPrimary } from '@/components/DashboardShell';

export default function AddProduct() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'Chotpoti', image: '' });
  const [preview, setPreview] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const previewRef = useRef('');
  function showLocalPreview(file) {
    if (previewRef.current.startsWith('blob:')) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url; setPreview(url);
  }
  function clearLocalPreview() {
    if (previewRef.current.startsWith('blob:')) URL.revokeObjectURL(previewRef.current);
    previewRef.current = ''; setPreview('');
  }
  useEffect(() => () => { if (previewRef.current.startsWith('blob:')) URL.revokeObjectURL(previewRef.current); }, []);

  async function onFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    const validationError = validateImageFile(f);
    if (validationError) { setError(validationError); e.target.value = ''; return; }
    showLocalPreview(f); setUploading(true); setError('');
    try { const url = await uploadImage(f); setForm(prev => ({ ...prev, image: url })); }
    catch (err) { setError(err.message || 'Image upload failed. Please try again.'); clearLocalPreview(); }
    finally { setUploading(false); }
  }
  function onImageUrl(e) {
    setForm(prev => ({ ...prev, image: e.target.value }));
    if (previewRef.current) clearLocalPreview();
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
          {(preview || form.image) ? <img src={preview || form.image} alt={form.name || 'Product preview'} className="w-20 h-20 rounded-2xl object-cover" /> : <span className="w-20 h-20 rounded-2xl bg-red-100 dark:bg-red-950 grid place-items-center text-red-600"><Camera /></span>}
          <div>
            <input ref={fileRef} type="file" accept={ACCEPTED_IMAGE_ACCEPT} onChange={onFile} className="peer sr-only" id="prod-img" />
            <label htmlFor="prod-img" className="inline-flex min-h-11 items-center text-sm font-bold text-red-600 cursor-pointer rounded peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-red-500 peer-focus-visible:ring-offset-1">{uploading ? 'Uploading…' : (preview || form.image) ? 'Change image' : 'Upload product image'}</label>
            <p className="text-xs text-zinc-400 mt-1">JPG, PNG or WebP · max 5MB · uploaded via ImgBB</p>
          </div>
        </div>
        <div>
          <label htmlFor="product-image-url" className="text-xs font-bold text-zinc-500">Image URL (optional)</label>
          <input id="product-image-url" type="url" inputMode="url" value={form.image} onChange={onImageUrl} placeholder="…or paste an image URL instead" className={`${inputCls} mt-1`} />
        </div>
        <div>
          <label htmlFor="product-name" className="text-xs font-bold text-zinc-500">Product name</label>
          <input id="product-name" required value={form.name} onChange={set('name')} placeholder="Product name" className={`${inputCls} mt-1`} />
        </div>
        <div>
          <label htmlFor="product-description" className="text-xs font-bold text-zinc-500">Description</label>
          <textarea id="product-description" required value={form.description} onChange={set('description')} placeholder="Description — ingredients, spice level, portion size…" className={`${inputCls} mt-1`} rows={4} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="product-price" className="text-xs font-bold text-zinc-500">Price (৳)</label>
            <input id="product-price" required type="number" inputMode="decimal" min="1" step="1" value={form.price} onChange={set('price')} placeholder="Price (৳)" className={`${inputCls} mt-1`} />
          </div>
          <div>
            <label htmlFor="product-category" className="text-xs font-bold text-zinc-500">Category</label>
            <select id="product-category" value={form.category} onChange={set('category')} className={`${inputCls} mt-1`}><option>Chotpoti</option><option>Fuska</option></select>
          </div>
        </div>
        {error && <p className="text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-3 py-2">{error} {error.includes('Premium') && <Link href="/dashboard/vendor/premium" className="font-bold underline">Go to Premium</Link>}</p>}
        <button disabled={busy || uploading} className={btnPrimary}>{busy ? 'Adding…' : 'Add product'}</button>
      </form>
    </div>
  );
}
