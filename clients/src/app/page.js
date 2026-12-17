'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Flame, ArrowRight, ShieldCheck, Bike, ChefHat } from 'lucide-react';
import { api } from '@/lib/api';
import ProductCard, { ProductSkeleton } from '@/components/ProductCard';

export default function Home() {
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const inFlightRef = useRef(false); const mountedRef = useRef(false);
  // silent=true (visibility refresh): no skeleton flicker, no new error
  // banner, keeps last good items on failure, skips if already in flight.
  async function load(silent = false) {
    if (silent && inFlightRef.current) return;
    inFlightRef.current = true;
    try { const d = await api.get('/api/products?limit=6&sort=newest'); if (mountedRef.current) { setItems(d.items); setError(''); } }
    catch (e) { if (!silent && mountedRef.current) setError(e.message); }
    finally { inFlightRef.current = false; if (!silent && mountedRef.current) setLoading(false); }
  }
  useEffect(() => {
    mountedRef.current = true;
    load();
    const onVisibilityChange = () => { if (document.visibilityState === 'visible') load(true); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { mountedRef.current = false; document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, []);
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#3b0a0a] via-red-800 to-orange-600 text-white">
        <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-orange-400/20 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 relative grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs font-semibold"><Flame size={13} /> Dhaka street food, made fresh</p>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.05] max-w-2xl text-balance">Tangy chotpoti & crispy fuska, from vendors near you.</h1>
            <p className="mt-4 max-w-xl text-red-100/90">Browse approved stalls, pick your quantity, and your vendor prepares it fresh. Demo payment — pay on delivery.</p>
            <div className="mt-8 flex flex-col min-[430px]:flex-row flex-wrap gap-3">
              <Link href="/browse" className="inline-flex min-h-12 items-center justify-center gap-2 bg-white text-red-800 font-bold px-6 py-3 rounded-full shadow-lg hover:scale-[1.02] transition">Browse Chotpoti & Fuska <ArrowRight size={17} /></Link>
              <Link href="/browse?category=Fuska" className="inline-flex min-h-12 items-center justify-center gap-2 border border-white/40 font-bold px-6 py-3 rounded-full hover:bg-white/10">Order Now</Link>
            </div>
            <div className="mt-10 grid grid-cols-3 max-w-lg gap-4 sm:gap-6 text-center">
              <div><p className="text-xl sm:text-2xl font-black">{items.length}+</p><p className="text-xs text-red-100/70 mt-0.5">fresh listings</p></div>
              <div><p className="text-xl sm:text-2xl font-black">2</p><p className="text-xs text-red-100/70 mt-0.5">classic categories</p></div>
              <div><p className="text-xl sm:text-2xl font-black">100%</p><p className="text-xs text-red-100/70 mt-0.5">admin approved</p></div>
            </div>
          </div>
          <div className="relative">
            <img src="/image/hero-chotpoti.jpg" alt="Fresh chotpoti topped with chickpeas, onions, chilies and tangy masala" loading="eager" fetchPriority="high" decoding="async" className="h-64 min-[430px]:h-72 sm:h-80 lg:h-[480px] xl:h-[540px] w-full rounded-3xl object-cover shadow-2xl shadow-black/30 ring-1 ring-white/25" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur px-3 py-1.5 text-xs font-bold text-red-800 shadow"><Flame size={13} /> Fresh &amp; made to order</span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid md:grid-cols-3 gap-4">
        {[{ icon: ChefHat, t: 'Made to order', d: 'Vendors prepare your chotpoti or fuska after you order, just like a real stall.' }, { icon: ShieldCheck, t: 'Admin approved', d: 'Every public product is reviewed and approved before it appears here.' }, { icon: Bike, t: 'Pay on delivery', d: 'No online payment for food orders yet. Demo payment — settle when it arrives.' }].map(f => (
          <div key={f.t} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-5 flex gap-4">
            <span className="w-11 h-11 shrink-0 rounded-xl bg-red-700 text-white grid place-items-center"><f.icon size={20} /></span>
            <div><h3 className="font-bold">{f.t}</h3><p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{f.d}</p></div>
          </div>
        ))}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div><h2 className="text-2xl sm:text-3xl font-black">Popular right now</h2><p className="text-sm text-zinc-500 mt-1">Latest approved chotpoti and fuska from our vendors.</p></div>
          <Link href="/browse" className="shrink-0 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-bold text-red-600">View all <ArrowRight size={15} /></Link>
        </div>
        {error && <p className="mt-6 bg-red-100 text-red-800 dark:bg-red-950 rounded-xl px-4 py-3 text-sm">Could not load products: {error}. Make sure the Express server is running.</p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-6">
          {loading ? Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />) : items.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
        {!loading && !error && items.length === 0 && <div className="mt-6 text-center py-14 bg-white dark:bg-[#241010] rounded-2xl border border-dashed border-red-200"><p className="font-bold">No approved products yet</p><p className="text-sm text-zinc-500 mt-1">Vendors need Premium and admin approval — check back soon.</p></div>}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="rounded-3xl bg-gradient-to-r from-red-800 to-orange-600 text-white p-6 sm:p-10 flex flex-col md:flex-row md:items-center gap-6 justify-between">
          <div><h2 className="text-2xl font-black">Sell your chotpoti here</h2><p className="text-red-100/90 text-sm mt-1 max-w-md">Register as a vendor, activate one-time Premium, add your products for admin approval, and start receiving orders.</p></div>
          <Link href="/signup?role=vendor" className="inline-flex min-h-12 shrink-0 items-center justify-center bg-white text-red-800 font-bold px-6 py-3 rounded-full">Become a vendor</Link>
        </div>
      </section>
    </div>
  );
}
