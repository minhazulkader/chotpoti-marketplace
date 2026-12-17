import Link from 'next/link';
import { Store, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/lib/api';

export default function ProductCard({ product }) {
  return (
    <Link href={`/products/${product.id || product._id}`} className="group block bg-white dark:bg-[#241010] rounded-2xl overflow-hidden border border-red-100 dark:border-red-950 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition">
      <div className="aspect-[16/10] bg-gradient-to-br from-red-700 to-orange-500 relative overflow-hidden">
        {product.image ? <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /> : <div className="w-full h-full grid place-items-center text-white/80 font-black text-4xl">{product.category?.[0]}</div>}
        <span className="absolute top-3 left-3 bg-white/90 text-red-800 text-xs font-bold px-2.5 py-1 rounded-full">{product.category}</span>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg leading-snug line-clamp-1">{product.name}</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 min-h-10">{product.description}</p>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 mt-2"><Store size={13} /> {product.vendorName || 'Local vendor'}</div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-xl font-black text-red-700 dark:text-red-400">{formatPrice(product.price)}</span>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-red-600">Order <ArrowRight size={15} /></span>
        </div>
      </div>
    </Link>
  );
}
export function ProductSkeleton() {
  return <div className="bg-white dark:bg-[#241010] rounded-2xl border border-red-100 dark:border-red-950 overflow-hidden animate-pulse"><div className="aspect-[16/10] bg-red-100 dark:bg-red-950" /><div className="p-4 space-y-3"><div className="h-4 bg-red-100 dark:bg-red-900 rounded w-3/4" /><div className="h-3 bg-red-50 dark:bg-red-950 rounded w-full" /><div className="h-5 bg-red-100 dark:bg-red-900 rounded w-1/3" /></div></div>;
}
