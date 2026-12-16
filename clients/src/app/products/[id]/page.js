'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Store, Minus, Plus } from 'lucide-react';
import { api, formatPrice } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

function ProductDetailInner() {
  const { id } = useParams(); const router = useRouter();
  const { data: session } = useSession(); const user = session?.user;
  const [p, setP] = useState(null); const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);

  useEffect(() => { api.get(`/api/products/${id}`).then(setP).catch(e => setError(e.message)).finally(() => setLoading(false)); }, [id]);

  async function order() {
    if (!user) { router.push(`/login?redirect=/products/${id}`); return; }
    setBusy(true); setMsg('');
    try { await api.post('/api/orders', { productId: id, quantity: qty }); setMsg('Order placed! The vendor will prepare it. View it in My Orders.'); }
    catch (e) { setMsg(e.message); } finally { setBusy(false); }
  }
  if (loading) return <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse"><div className="h-72 bg-red-100 dark:bg-red-950 rounded-3xl" /><div className="h-6 bg-red-100 dark:bg-red-950 rounded mt-6 w-1/2" /></div>;
  if (error || !p) return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-black">Product not available</h1><p className="text-zinc-500 mt-2 text-sm">{error || 'This product may not be approved yet.'}</p><Link href="/browse" className="text-red-600 font-bold text-sm">Back to Browse</Link></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-2 gap-8">
      <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-red-700 to-orange-500 h-72 md:h-full min-h-72">{p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-white font-black text-7xl">{p.category?.[0]}</div>}</div>
      <div>
        <span className="bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 text-xs font-bold px-3 py-1 rounded-full">{p.category}</span>
        <h1 className="text-3xl font-black mt-3">{p.name}</h1>
        <p className="flex items-center gap-1.5 text-sm text-zinc-500 mt-2"><Store size={15} /> by {p.vendorName || 'Local vendor'}</p>
        <p className="text-zinc-600 dark:text-zinc-300 mt-4 leading-relaxed">{p.description}</p>
        <p className="text-3xl font-black text-red-700 dark:text-red-400 mt-5">{formatPrice(p.price)}</p>

        <div className="mt-6 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-5">
          <p className="font-bold text-sm">Quantity</p>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="w-11 h-11 shrink-0 rounded-full border border-red-200 grid place-items-center"><Minus size={16} /></button>
            <span aria-live="polite" aria-label={`Quantity ${qty}`} className="font-black text-lg w-8 text-center">{qty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(qty + 1)} className="w-11 h-11 shrink-0 rounded-full border border-red-200 grid place-items-center"><Plus size={16} /></button>
            <span className="ml-auto font-bold">Total: {formatPrice(p.price * qty)}</span>
          </div>
          <button disabled={busy} onClick={order} className="mt-4 w-full bg-gradient-to-r from-red-700 to-red-600 text-white font-bold py-3 rounded-full disabled:opacity-50">{busy ? 'Placing order…' : user ? 'Place order' : 'Log in to order'}</button>
          <p className="text-xs text-zinc-500 mt-2 text-center">Demo Payment — no online payment. Pay the vendor on delivery.</p>
          {msg && <p className="mt-3 text-sm bg-orange-50 dark:bg-red-950 border border-red-100 rounded-xl px-3 py-2">{msg} {msg.startsWith('Order placed') && <Link className="text-red-600 font-bold" href="/dashboard/user/orders">View My Orders</Link>}</p>}
        </div>
      </div>
    </div>
  );
}
export default function ProductDetail() { return <Suspense><ProductDetailInner /></Suspense>; }
