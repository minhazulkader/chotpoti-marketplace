'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { PageHeader, inputCls, btnPrimary } from '@/components/DashboardShell';
export default function AdminSettings() {
  const [me, setMe] = useState(null); const [name, setName] = useState(''); const [image, setImage] = useState(''); const [msg, setMsg] = useState('');
  useEffect(() => { api.get('/api/users/me').then(u => { setMe(u); setName(u.name || ''); setImage(u.image || ''); }).catch(() => {}); }, []);
  async function save(e) { e.preventDefault(); try { await api.patch('/api/users/me', { name, image }); setMsg('Settings saved.'); } catch (err) { setMsg(err.message); } }
  return (
    <div className="max-w-xl">
      <PageHeader title="Settings" subtitle="Admin account settings. Marketplace-wide configuration lives in server environment variables." />
      <form onSubmit={save} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-6 space-y-4">
        <div><label htmlFor="settings-name" className="text-xs font-bold text-zinc-500">Admin name</label><input id="settings-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} className={`${inputCls} mt-1`} /></div>
        <div><label htmlFor="settings-email" className="text-xs font-bold text-zinc-500">Email</label><input id="settings-email" type="email" autoComplete="email" value={me?.email || ''} disabled className={`${inputCls} mt-1 opacity-60`} /></div>
        <div><label htmlFor="settings-image" className="text-xs font-bold text-zinc-500">Profile image URL</label><input id="settings-image" value={image} onChange={e => setImage(e.target.value)} className={`${inputCls} mt-1`} /></div>
        {msg && <p className="text-sm bg-red-50 dark:bg-red-950 rounded-xl px-3 py-2">{msg}</p>}
        <button className={btnPrimary}>Save settings</button>
      </form>
      <div className="mt-4 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-6 text-sm space-y-2">
        <p className="font-bold">Server configuration (read-only here)</p>
        <p className="text-zinc-500">Stripe Price ID, ImgBB key, Google OAuth and MongoDB URI are configured in <b>server/.env</b> — never expose secrets in the frontend. See PROJECT_CONTEXT.md.</p>
      </div>
    </div>
  );
}
