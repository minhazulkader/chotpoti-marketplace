'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { api } from '@/lib/api';
import ProductCard, { ProductSkeleton } from '@/components/ProductCard';

function BrowseInner() {
  const params = useSearchParams();
  const [search, setSearch] = useState(''); const [category, setCategory] = useState(params.get('category') || '');
  const [sort, setSort] = useState('newest'); const [minPrice, setMinPrice] = useState(''); const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1); const [data, setData] = useState({ items: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const inFlightRef = useRef(false); const mountedRef = useRef(false);
  // Latest committed filter values, read by fetches so visibility-triggered
  // refreshes always use the current filters/page (never stale closures).
  const paramsRef = useRef(null);
  useEffect(() => { paramsRef.current = { search: debouncedSearch, category, sort, minPrice, maxPrice, page }; });

  // Debounce search typing (~300ms); all other filters fetch immediately.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // silent=true (visibility refresh): no skeleton/error flicker, keeps last
  // good data on failure, and skips if a request is already in flight.
  async function fetchProducts(silent = false) {
    if (silent && inFlightRef.current) return;
    inFlightRef.current = true;
    if (!silent) { setLoading(true); setError(''); }
    const { search: s, category: c, sort: so, minPrice: min, maxPrice: max, page: p } = paramsRef.current;
    const q = new URLSearchParams({ search: s, category: c, sort: so, page: p, limit: 12 });
    if (min) q.set('minPrice', min); if (max) q.set('maxPrice', max);
    try { const d = await api.get(`/api/products?${q}`); if (mountedRef.current) { setData(d); setError(''); } }
    catch (e) { if (!silent && mountedRef.current) setError(e.message); }
    finally { inFlightRef.current = false; if (!silent && mountedRef.current) setLoading(false); }
  }

  useEffect(() => {
    mountedRef.current = true;
    const onVisibilityChange = () => { if (document.visibilityState === 'visible') fetchProducts(true); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { mountedRef.current = false; document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, []);

  useEffect(() => { fetchProducts(); }, [debouncedSearch, category, sort, minPrice, maxPrice, page]);

  const input = 'w-full min-h-11 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 rounded-xl px-3 py-2.5 text-base sm:text-sm outline-none focus:ring-2 focus:ring-red-500';
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl sm:text-4xl font-black">Browse Chotpoti & Fuska</h1>
      <p className="text-zinc-500 dark:text-zinc-400 mt-1">Approved chotpoti and fuska from local vendors.</p>

      <div className="mt-6 rounded-2xl border border-red-100 dark:border-red-950 bg-white dark:bg-[#241010] p-4 shadow-sm">
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <label className="relative lg:col-span-2"><Search size={16} className="absolute left-3 top-3.5 text-zinc-400" /><input aria-label="Search by product name" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by product name" className={`${input} pl-9`} /></label>
        <select aria-label="Category" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }} className={input}><option value="">All categories</option><option>Chotpoti</option><option>Fuska</option></select>
        <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)} className={input}><option value="newest">Newest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select>
        <div className="flex gap-2"><input aria-label="Minimum price" inputMode="decimal" type="number" min="0" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1); }} placeholder="Min ৳" className={input} /><input aria-label="Maximum price" inputMode="decimal" type="number" min="0" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1); }} placeholder="Max ৳" className={input} /></div>
      </div>
      </div>

      {error && <p className="mt-6 bg-red-100 text-red-800 dark:bg-red-950 rounded-xl px-4 py-3 text-sm">Could not load products: {error}</p>}
      <p className="text-xs text-zinc-500 mt-4">{data.total} product{data.total === 1 ? '' : 's'} found</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mt-3">
        {loading ? Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />) : data.items.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
      {!loading && data.items.length === 0 && !error && <div className="text-center py-16 bg-white dark:bg-[#241010] rounded-2xl border border-dashed border-red-200 mt-4"><p className="font-bold">Nothing matches those filters</p><p className="text-sm text-zinc-500 mt-1">Try a different search or clear the price range.</p></div>}
      {data.pages > 1 && <div className="flex justify-center gap-2 mt-8">
        <button disabled={page <= 1} aria-label="Previous page" onClick={() => setPage(page - 1)} className="min-h-11 px-4 py-2 rounded-full bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 text-sm font-bold disabled:opacity-40">Previous</button>
        <span className="inline-flex min-h-11 items-center px-3 text-sm font-bold">{page} / {data.pages}</span>
        <button disabled={page >= data.pages} aria-label="Next page" onClick={() => setPage(page + 1)} className="min-h-11 px-4 py-2 rounded-full bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 text-sm font-bold disabled:opacity-40">Next</button>
      </div>}
    </div>
  );
}
export default function BrowsePage() { return <Suspense><BrowseInner /></Suspense>; }
