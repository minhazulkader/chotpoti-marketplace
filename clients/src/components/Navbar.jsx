'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Flame, Moon, Sun, Menu, X, LayoutDashboard, LogOut, Home, ShoppingBag, LogIn, UserPlus } from 'lucide-react';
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
  const pathname = usePathname();
  const dashHref = user ? `/dashboard/${user.role === 'vendor' ? 'vendor' : user.role === 'admin' ? 'admin' : 'user'}` : '/login';
  const isActive = (href) => href === '/' ? pathname === '/' : pathname.startsWith(href);
  const desktopLink = (href) => `inline-flex min-h-11 items-center px-1 text-sm font-medium transition-colors ${isActive(href) ? 'text-red-600 font-bold' : 'hover:text-red-600'}`;
  const mobileLink = (href) => `flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold transition-colors ${isActive(href) ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300' : 'hover:bg-red-50 dark:hover:bg-red-950'}`;

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/85 dark:bg-[#170808]/85 border-b border-red-100 dark:border-red-950">
      <nav aria-label="Primary" className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 font-black text-xl tracking-tight" aria-label="Chotpoti home">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-700 via-red-600 to-orange-500 text-white grid place-items-center shadow-lg shadow-red-900/20"><Flame size={20} /></span>
          Chotpoti<span className="text-red-600">.</span>
        </Link>
        <div className="hidden lg:flex flex-1 items-center justify-center gap-6">
          <Link className={desktopLink('/')} href="/" aria-current={isActive('/') ? 'page' : undefined}>Home</Link>
          <Link className={desktopLink('/browse')} href="/browse" aria-current={isActive('/browse') ? 'page' : undefined}>Browse Chotpoti</Link>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={toggle} aria-label="Toggle theme" className="min-h-11 min-w-11 grid place-items-center rounded-full hover:bg-red-50 dark:hover:bg-red-950">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          {!isPending && !user && (
            <div className="hidden lg:flex items-center gap-2">
              <Link href="/login" className="inline-flex min-h-11 items-center px-3 text-sm font-semibold hover:text-red-600">Log in</Link>
              <Link href="/signup" className="inline-flex min-h-11 items-center text-sm font-bold text-white bg-gradient-to-r from-red-700 to-red-600 px-5 rounded-full shadow hover:opacity-90">Sign up</Link>
            </div>
          )}
          {user && (
            <>
              <Link href={dashHref} aria-current={isActive('/dashboard') ? 'page' : undefined} className="hidden lg:inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white bg-red-600 px-4 rounded-full shadow-sm hover:bg-red-700"><LayoutDashboard size={15} /> Dashboard</Link>
              <Link href={dashHref} aria-label="Your dashboard" className="rounded-full"><Avatar src={user.image} name={user.name} className="w-9 h-9 ring-2 ring-red-200" /></Link>
              <button type="button" aria-label="Log out" onClick={async () => { await signOut(); router.push('/'); }} className="hidden lg:grid min-h-11 min-w-11 place-items-center rounded-full hover:bg-red-50 dark:hover:bg-red-950"><LogOut size={18} /></button>
            </>
          )}
          <button type="button" className="lg:hidden min-h-11 min-w-11 grid place-items-center rounded-full hover:bg-red-50 dark:hover:bg-red-950" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} aria-controls="mobile-nav" aria-haspopup="true">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
      {open && (
        <div id="mobile-nav" className="lg:hidden border-t border-red-100 dark:border-red-950 bg-white/95 dark:bg-[#170808]/95 backdrop-blur shadow-lg">
          <nav aria-label="Mobile navigation" className="px-4 py-3 flex flex-col gap-1">
            <Link href="/" onClick={() => setOpen(false)} aria-current={isActive('/') ? 'page' : undefined} className={mobileLink('/')}><Home size={19} className="shrink-0" /> Home</Link>
            <Link href="/browse" onClick={() => setOpen(false)} aria-current={isActive('/browse') ? 'page' : undefined} className={mobileLink('/browse')}><ShoppingBag size={19} className="shrink-0" /> Browse Chotpoti</Link>
            {user && (
              <>
                <Link href={dashHref} onClick={() => setOpen(false)} aria-current={isActive('/dashboard') ? 'page' : undefined} className={mobileLink(dashHref)}><LayoutDashboard size={19} className="shrink-0" /> Dashboard</Link>
                <button type="button" onClick={async () => { setOpen(false); await signOut(); router.push('/'); }} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-base font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950"><LogOut size={19} className="shrink-0" /> Log out</button>
              </>
            )}
            {!user && (
              <div className="flex gap-2 mt-3 pt-3 border-t border-red-100 dark:border-red-950">
                <Link href="/login" onClick={() => setOpen(false)} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-red-200 dark:border-red-900 text-base font-bold hover:bg-red-50 dark:hover:bg-red-950"><LogIn size={17} /> Log in</Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-700 to-red-600 text-base font-bold text-white shadow hover:opacity-90"><UserPlus size={17} /> Sign up</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
