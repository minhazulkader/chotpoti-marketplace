'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LayoutDashboard, ShoppingBag, User, Package, PlusCircle, Inbox, Crown, Users, Store, ShieldCheck, CreditCard, Settings, Menu, X, LogOut, Moon, Sun, BadgeCheck } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';
import { api } from '@/lib/api';
import { useTheme } from './Providers';
import Avatar from './Avatar';

const NAV = {
  user: [
    { href: '/dashboard/user', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/user/orders', label: 'My Orders', icon: ShoppingBag },
    { href: '/dashboard/profile', label: 'Profile Settings', icon: User },
  ],
  vendor: [
    { href: '/dashboard/vendor', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/vendor/products', label: 'My Products', icon: Package },
    { href: '/dashboard/vendor/add-product', label: 'Add Product', icon: PlusCircle },
    { href: '/dashboard/vendor/orders', label: 'Incoming Orders', icon: Inbox },
    { href: '/dashboard/vendor/premium', label: 'Premium Status', icon: Crown },
    { href: '/dashboard/profile', label: 'Profile Settings', icon: User },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/admin/users', label: 'All Users', icon: Users },
    { href: '/dashboard/admin/vendors', label: 'All Vendors', icon: Store },
    { href: '/dashboard/admin/customers', label: 'All Customers', icon: Users },
    { href: '/dashboard/admin/approvals', label: 'Product Approvals', icon: ShieldCheck },
    { href: '/dashboard/admin/products', label: 'All Products', icon: Package },
    { href: '/dashboard/admin/orders', label: 'All Orders', icon: ShoppingBag },
    { href: '/dashboard/admin/payments', label: 'Payment Records', icon: CreditCard },
    { href: '/dashboard/admin/settings', label: 'Settings', icon: Settings },
    { href: '/dashboard/profile', label: 'Profile Settings', icon: User },
  ],
};
export const roleHome = (role) => role === 'vendor' ? '/dashboard/vendor' : role === 'admin' ? '/dashboard/admin' : '/dashboard/user';

export default function DashboardShell({ children }) {
  const pathname = usePathname(); const router = useRouter();
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState(null); const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null); const drawerCloseRef = useRef(null);
  const { theme, toggle } = useTheme();
  const user = me || session?.user;
  const role = user?.role || 'user';

  useEffect(() => {
    if (!isPending && !session?.user) router.replace('/login?redirect=/dashboard');
    else if (session?.user) api.get('/api/users/me').then(setMe).catch(() => setMe(session.user));
  }, [isPending, session?.user?.id]); // eslint-disable-line

  // Mobile drawer: Escape closes it, focus moves to the close button on open
  // and returns to the menu button on close.
  useEffect(() => {
    if (!open) return;
    const menuButton = menuButtonRef.current;
    drawerCloseRef.current?.focus();
    function onKeyDown(e) { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); } }
    document.addEventListener('keydown', onKeyDown, true);
    return () => { document.removeEventListener('keydown', onKeyDown, true); menuButton?.focus(); };
  }, [open]);

  // Redirect when a role opens another role's section
  useEffect(() => {
    if (!user) return;
    const seg = pathname.split('/')[2];
    if (seg && ['user', 'vendor', 'admin'].includes(seg) && seg !== role) router.replace(roleHome(role));
  }, [pathname, role, user?.id]); // eslint-disable-line

  if (isPending || !user) return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-zinc-500">Loading dashboard…</div>;
  const items = NAV[role] || NAV.user;

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-5 border-b border-red-100 dark:border-red-950">
        <Avatar src={user.image} name={user.name} className="w-11 h-11" textClassName="font-black" />
        <div className="min-w-0 flex-1">
          <p className="font-bold truncate flex items-center gap-1">{user.name} {user.premium && <BadgeCheck size={15} className="text-amber-500 shrink-0" />}</p>
          <p className="text-xs text-zinc-500 truncate">{user.email}</p>
          <span className="inline-block mt-1 text-[11px] font-bold uppercase bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 px-2 py-0.5 rounded-full">{role}{role === 'vendor' ? (user.premium ? ' · Premium' : ' · Free') : ''}</span>
        </div>
        <button ref={drawerCloseRef} type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="lg:hidden shrink-0 min-h-11 min-w-11 grid place-items-center rounded-full hover:bg-red-50 dark:hover:bg-red-950"><X size={20} /></button>
      </div>
      <nav aria-label={`${role} dashboard`} className="p-3 space-y-1 flex-1 overflow-y-auto">
        {items.map(i => {
          const active = pathname === i.href;
          return <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${active ? 'bg-gradient-to-r from-red-700 to-red-600 text-white shadow' : 'hover:bg-red-50 dark:hover:bg-red-950'}`}><i.icon size={17} /> {i.label}</Link>;
        })}
      </nav>
      <div className="p-3 border-t border-red-100 dark:border-red-950 space-y-1">
        <button type="button" onClick={toggle} className="w-full flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-950">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
        <button type="button" onClick={async () => { await signOut(); router.push('/'); }} className="w-full flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-950 text-red-600"><LogOut size={17} /> Log out</button>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto flex items-stretch min-h-[calc(100vh-4rem)]">
      <aside className="hidden lg:block w-72 shrink-0 bg-white dark:bg-[#1e0d0d] border-r border-red-100 dark:border-red-950 sticky top-16 h-[calc(100vh-4rem)]">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} /><aside role="dialog" aria-modal="true" aria-label={`${role} dashboard menu`} className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-white dark:bg-[#1e0d0d] shadow-xl overflow-y-auto">{sidebar}</aside></div>}
      <section className="flex-1 min-w-0">
        <div className="lg:hidden flex items-center gap-2 px-4 py-2 border-b border-red-100 dark:border-red-950 bg-white dark:bg-[#1e0d0d] sticky top-16 z-30">
          <button ref={menuButtonRef} type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-haspopup="true" className="min-h-11 min-w-11 grid place-items-center rounded-full hover:bg-red-50 dark:hover:bg-red-950 -ml-2.5"><Menu /></button>
          <span className="font-bold capitalize">{role} dashboard</span>
        </div>
        <div className="p-4 sm:p-7">{children}</div>
      </section>
    </div>
  );
}
export function PageHeader({ title, subtitle, action }) {
  return <div className="flex flex-wrap items-end justify-between gap-3 mb-6"><div><h1 className="text-2xl sm:text-3xl font-black">{title}</h1>{subtitle && <p className="text-sm text-zinc-500 mt-1">{subtitle}</p>}</div>{action}</div>;
}
export function StatCard({ label, value, icon: Icon }) {
  return <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4 min-w-0"><span className="w-11 h-11 rounded-xl bg-red-700 text-white grid place-items-center shrink-0"><Icon size={20} /></span><div className="min-w-0"><p className="text-xl sm:text-2xl font-black leading-none break-words">{value ?? '—'}</p><p className="text-xs text-zinc-500 mt-1.5">{label}</p></div></div>;
}
export function EmptyState({ title, text }) { return <div className="text-center py-14 bg-white dark:bg-[#241010] rounded-2xl border border-dashed border-red-200 dark:border-red-900"><p className="font-bold">{title}</p><p className="text-sm text-zinc-500 mt-1">{text}</p></div>; }
export const th = 'text-left text-xs font-bold uppercase tracking-wide text-zinc-500 px-4 py-3';
export const td = 'px-4 py-3 text-sm';
export const inputCls = 'w-full bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-red-500';
export const btnPrimary = 'inline-flex min-h-11 items-center justify-center gap-1.5 bg-gradient-to-r from-red-700 to-red-600 text-white text-sm font-bold px-4 py-2.5 rounded-full disabled:opacity-50';
export const btnGhost = 'inline-flex min-h-11 items-center justify-center gap-1.5 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 text-sm font-bold px-3.5 py-2 rounded-full hover:border-red-300';

// Accessible modal/page overlay: scrolls within the viewport on short screens,
// closes on Escape/backdrop, traps Tab focus inside the panel, locks body scroll,
// focuses the first control on open and restores focus on close.
export function Modal({ title, onClose, children }) {
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);
  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const panel = panelRef.current;
    const focusables = () => panel ? [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')] : [];
    const first = focusables()[0];
    if (first) first.focus(); else panel?.focus();
    function onKeyDown(e) {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key === 'Tab' && panel) {
        const items = focusables();
        if (!items.length) return;
        const firstItem = items[0]; const lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
      }
    }
    document.addEventListener('keydown', onKeyDown, true);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto" onClick={onClose}>
      <div className="flex min-h-full items-center justify-center p-4">
        <div ref={panelRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onClick={e => e.stopPropagation()} className="w-full outline-none">
          {children}
        </div>
      </div>
    </div>
  );
}
