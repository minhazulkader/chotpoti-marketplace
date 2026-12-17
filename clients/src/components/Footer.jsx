'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
export default function Footer() {
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="bg-[#170808] text-red-100/80 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 font-black text-white text-lg"><span className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-700 to-orange-500 grid place-items-center"><Flame size={17} /></span> Chotpoti.</div>
          <p className="text-sm mt-3 text-red-100/60">Fresh chotpoti and fuska from trusted local vendors, made to order.</p>
        </div>
        <div className="text-sm flex flex-col gap-2">
          <p className="font-bold text-white">Explore</p>
          <Link href="/browse" className="py-3">Browse Chotpoti</Link><Link href="/browse?category=Fuska" className="py-3">Fuska</Link><Link href="/signup" className="py-3">Become a vendor</Link>
        </div>
        <div className="text-sm flex flex-col gap-2">
          <p className="font-bold text-white">Account</p>
          <Link href="/login" className="py-3">Log in</Link><Link href="/signup" className="py-3">Sign up</Link><Link href="/dashboard" className="py-3">Dashboard</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-red-100/40">© {year} Chotpoti & Fuska Marketplace</div>
    </footer>
  );
}
