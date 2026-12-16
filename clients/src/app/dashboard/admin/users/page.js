'use client';
import { Suspense, useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { api, formatDate } from '@/lib/api';
import { PageHeader, EmptyState, th, td, inputCls, Modal, btnGhost } from '@/components/DashboardShell';
import Avatar from '@/components/Avatar';

function UsersInner() {
  const params = useSearchParams(); const pathname = usePathname();
  const fixedRole = params.get('role') || (pathname.includes('/vendors') ? 'vendor' : pathname.includes('/customers') ? 'user' : '');
  const [users, setUsers] = useState([]); const [search, setSearch] = useState(''); const [role, setRole] = useState(fixedRole);
  const [premium, setPremium] = useState(''); const [error, setError] = useState(''); const [selected, setSelected] = useState(null);
  const title = fixedRole === 'vendor' ? 'All Vendors' : fixedRole === 'user' ? 'All Customers' : 'All Users';

  async function load() {
    const q = new URLSearchParams({ search, role, premium });
    try { setUsers(await api.get(`/api/admin/users?${q}`)); } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, [search, role, premium]); // eslint-disable-line

  return (
    <div>
      <PageHeader title={title} subtitle="Every registered account. Passwords and auth tokens are never shown." />
      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <input aria-label="Search name or email" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email" className={inputCls} />
        {!fixedRole && <select aria-label="Filter by role" value={role} onChange={e => setRole(e.target.value)} className={inputCls}><option value="">All roles</option><option value="user">Customer</option><option value="vendor">Vendor</option><option value="admin">Admin</option></select>}
        <select aria-label="Filter by premium status" value={premium} onChange={e => setPremium(e.target.value)} className={inputCls}><option value="">Premium: all</option><option value="true">Premium only</option><option value="false">Free only</option></select>
      </div>
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {users.length === 0 ? <EmptyState title="No users match" text="Try clearing the search or filters." /> :
      <>
      <div className="space-y-3 md:hidden">
        {users.map(u => (
          <div key={u.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <Avatar src={u.image} name={u.name} className="w-11 h-11 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{u.name}</p>
                <p className="text-xs text-zinc-500 break-words">{u.email}</p>
              </div>
              <span className="capitalize text-xs font-bold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 px-2.5 py-1 rounded-full shrink-0">{u.role}</span>
            </div>
            <p className="text-xs text-zinc-500 mt-3">{u.role === 'vendor' ? (u.premium ? 'Premium' : 'Free') : '—'} · Registered {formatDate(u.createdAt)}</p>
            <button type="button" onClick={async () => { try { setSelected(await api.get(`/api/admin/users/${u.id}`)); } catch (e) { alert(e.message); } }} className={`${btnGhost} w-full mt-3`}>View details</button>
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[760px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>User</th><th scope="col" className={th}>Role</th><th scope="col" className={th}>Premium</th><th scope="col" className={th}>Registered</th><th scope="col" className={th}>Action</th></tr></thead>
        <tbody>{users.map(u => (
          <tr key={u.id} className="border-b border-red-50 dark:border-red-950/60 last:border-0">
            <td className={td}><div className="flex items-center gap-3"><Avatar src={u.image} name={u.name} className="w-9 h-9" /><div><p className="font-semibold">{u.name}</p><p className="text-xs text-zinc-500">{u.email}</p></div></div></td>
            <td className={td}><span className="capitalize text-xs font-bold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 px-2.5 py-1 rounded-full">{u.role}</span></td>
            <td className={td}>{u.role === 'vendor' ? (u.premium ? 'Premium' : 'Free') : '—'}</td>
            <td className={td}>{formatDate(u.createdAt)}</td>
            <td className={td}><button type="button" onClick={async () => { try { setSelected(await api.get(`/api/admin/users/${u.id}`)); } catch (e) { alert(e.message); } }} className="inline-flex min-h-11 items-center text-sm font-bold text-red-600">View details</button></td>
          </tr>))}</tbody></table>
      </div>
      </>}
      {selected && <Modal title={`User details for ${selected.name}`} onClose={() => setSelected(null)}>
        <div className="bg-white dark:bg-[#241010] rounded-2xl p-6 w-full max-w-sm mx-auto space-y-2 text-sm">
          <h3 className="font-black text-lg">{selected.name}</h3>
          <p className="text-zinc-500 break-words">{selected.email}</p>
          <p>Role: <b className="capitalize">{selected.role}</b></p>
          <p>Premium: <b>{selected.premium ? 'Yes (verified via Stripe)' : 'No'}</b></p>
          {selected.premiumActivatedAt && <p>Premium since: {formatDate(selected.premiumActivatedAt)}</p>}
          <p>Registered: {formatDate(selected.createdAt)}</p>
          <p>Products: {selected.productCount ?? 0} · Orders involved: {selected.orderCount ?? 0}</p>
          {selected.stripeCheckoutSessionId && <p className="text-xs break-all">Stripe session: {selected.stripeCheckoutSessionId}</p>}
          <button type="button" onClick={() => setSelected(null)} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-red-600">Close</button>
        </div>
      </Modal>}
    </div>
  );
}
export default function AdminUsersPage() { return <Suspense><UsersInner /></Suspense>; }
