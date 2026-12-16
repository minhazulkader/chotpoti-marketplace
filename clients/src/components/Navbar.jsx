'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Flame, Moon, Sun, Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useSession, signOut } from '@/lib/auth-client';
import { useTheme } from './Providers';
import Avatar from './Avatar';

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const dashHref = user ? `/dashboard/${user.role === 'vendor' ? 'vendor' : user.role === 'admin' ? 'admin' : 'user'}` : '/login';

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/85 dark:bg-[#170808]/85 border-b border-red-100 dark:border-red-950">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-2 font-black text-xl tracking-tight">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-700 via-red-600 to-orange-500 text-white grid place-items-center shadow-lg shadow-red-900/20"><Flame size={20} /></span>
          Chotpoti<span className="text-red-600">.</span>
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link className="hover:text-red-600 inline-flex min-h-11 items-center" href="/">Home</Link>
          <Link className="hover:text-red-600 inline-flex min-h-11 items-center" href="/browse">Browse Chotpoti</Link>
          {user && <Link className="hover:text-red-600 inline-flex min-h-11 items-center" href={dashHref}>Dashboard</Link>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggle} aria-label="Toggle theme" className="min-h-11 min-w-11 grid place-items-center p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-950">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          {!isPending && !user && <>
            <Link href="/login" className="hidden sm:inline-flex min-h-11 items-center text-sm font-semibold hover:text-red-600 px-2">Log in</Link>
            <Link href="/signup" className="inline-flex min-h-11 items-center text-sm font-bold text-white bg-gradient-to-r from-red-700 to-red-600 px-4 py-2 rounded-full shadow hover:opacity-90">Sign up</Link>
          </>}
          {user && <>
            <Link href={dashHref} className="hidden sm:flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white bg-red-600 px-3 py-2 rounded-full"><LayoutDashboard size={15} /> Dashboard</Link>
            <Avatar src={user.image} name={user.name} className="w-9 h-9 ring-2 ring-red-200" />
            <button type="button" aria-label="Log out" onClick={async () => { await signOut(); router.push('/'); }} className="min-h-11 min-w-11 grid place-items-center p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-950"><LogOut size={18} /></button>
          </>}
          <button type="button" className="md:hidden min-h-11 min-w-11 grid place-items-center p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-950" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} aria-haspopup="true">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
      {open && <div className="md:hidden px-4 pb-4 flex flex-col gap-1 text-sm font-medium">
        <Link href="/" onClick={() => setOpen(false)} className="flex min-h-11 items-center">Home</Link>
        <Link href="/browse" onClick={() => setOpen(false)} className="flex min-h-11 items-center">Browse Chotpoti</Link>
        {user && <Link href={dashHref} onClick={() => setOpen(false)} className="flex min-h-11 items-center">Dashboard</Link>}
        {!user && <><Link href="/login" onClick={() => setOpen(false)} className="flex min-h-11 items-center">Log in</Link><Link href="/signup" onClick={() => setOpen(false)} className="flex min-h-11 items-center">Sign up</Link></>}
      </div>}
    </header>
  );
}
