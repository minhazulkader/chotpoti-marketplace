'use client';
import { useEffect, useRef, useState } from 'react';
import { api, uploadImage } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { PageHeader, inputCls, btnPrimary } from '@/components/DashboardShell';
import Avatar from '@/components/Avatar';
import { BadgeCheck, Crown } from 'lucide-react';

export default function ProfileSettings() {
  const { data: session, refetch } = useSession();
  const [me, setMe] = useState(null); const [name, setName] = useState(''); const [image, setImage] = useState('');
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  useEffect(() => { api.get('/api/users/me').then(u => { setMe(u); setName(u.name || ''); setImage(u.image || ''); }).catch(() => {}); }, [session?.user?.id]); // eslint-disable-line

  async function onFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    setUploading(true); setMsg('');
    try { setImage(await uploadImage(f)); } catch (err) { setMsg(err.message); } finally { setUploading(false); }
  }
  async function save(e) {
    e.preventDefault(); setBusy(true); setMsg('');
    try { await api.patch('/api/users/me', { name, image }); setMsg('Profile saved.'); refetch?.(); } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  }
  if (!me) return <p className="text-sm text-zinc-500">Loading profile…</p>;
  return (
    <div className="max-w-xl">
      <PageHeader title="Profile Settings" subtitle="Your name and photo appear across the marketplace." />
      <form onSubmit={save} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src={image} name={me.name} className="w-20 h-20 ring-2 ring-red-200" textClassName="text-2xl font-black" />
          <div>
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="peer sr-only" id="pf" />
            <label htmlFor="pf" className="inline-flex min-h-11 items-center text-sm font-bold text-red-600 cursor-pointer rounded peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-red-500 peer-focus-visible:ring-offset-1">{uploading ? 'Uploading…' : 'Change photo'}</label>
            <p className="text-xs text-zinc-400 mt-1">Hosted via ImgBB · max 5MB · JPG/PNG/WebP/GIF</p>
          </div>
        </div>
        <div><label htmlFor="profile-name" className="text-xs font-bold text-zinc-500">Name</label><input id="profile-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} className={`${inputCls} mt-1`} /></div>
        <div><label htmlFor="profile-email" className="text-xs font-bold text-zinc-500">Email (from sign-in)</label><input id="profile-email" type="email" autoComplete="email" value={me.email} disabled className={`${inputCls} mt-1 opacity-60`} /></div>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs font-bold uppercase bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 px-3 py-1.5 rounded-full">{me.role}</span>
          {me.role === 'vendor' && <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full ${me.premium ? 'bg-amber-100 text-amber-800' : 'bg-zinc-200 text-zinc-600'}`}><Crown size={13} /> {me.premium ? 'Premium active' : 'Free plan'}</span>}
          {me.premium && <span className="inline-flex items-center gap-1 text-xs text-emerald-600"><BadgeCheck size={14} /> Verified premium</span>}
        </div>
        {msg && <p className="text-sm bg-red-50 dark:bg-red-950 rounded-xl px-3 py-2">{msg}</p>}
        <button disabled={busy || uploading} className={btnPrimary}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </div>
  );
}
