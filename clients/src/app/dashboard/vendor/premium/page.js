'use client';
import { useEffect, useState } from 'react';
import { Crown, Check, ShieldCheck } from 'lucide-react';
import { api, formatPrice, formatDate } from '@/lib/api';
import { PageHeader, btnPrimary, th, td } from '@/components/DashboardShell';

export default function PremiumPage() {
  const [status, setStatus] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function load() { try { setStatus(await api.get('/api/stripe/payment-status')); } catch (e) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function checkout() {
    setBusy(true); setError('');
    try { const { url } = await api.post('/api/stripe/create-checkout-session', {}); window.location.href = url; }
    catch (e) { setError(e.message); setBusy(false); }
  }
  const premium = status?.premium;
  return (
    <div className="max-w-2xl">
      <PageHeader title="Premium Status" subtitle="One-time lifetime payment. No subscription, no renewals." />
      <div className="rounded-3xl bg-gradient-to-br from-red-800 via-red-700 to-orange-600 text-white p-7">
        <div className="flex items-center gap-3"><span className="w-12 h-12 rounded-2xl bg-white/15 grid place-items-center"><Crown /></span><div><h2 className="text-xl font-black">{premium ? 'Premium is active' : 'Vendor Premium'}</h2><p className="text-sm text-red-100/90">{premium ? 'You can create unlimited products (subject to admin approval).' : 'Unlock product creation for your stall.'}</p></div></div>
        {premium ? <p className="mt-5 inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm font-bold"><ShieldCheck size={16} /> Lifetime premium — no further payment needed</p> :
          <button disabled={busy || !status} onClick={checkout} className="mt-6 bg-white text-red-800 font-bold px-6 py-3 rounded-full disabled:opacity-50">{busy ? 'Opening Stripe…' : 'Activate Premium with Stripe'}</button>}
        <p className="text-xs text-red-100/70 mt-3">Secure checkout on Stripe. Your account email is filled in automatically. Receipt email is sent by Stripe.</p>
        {error && <p className="mt-3 text-sm bg-white/15 rounded-xl px-3 py-2">{error}</p>}
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mt-4 text-sm">
        {['Create products instantly after payment verification', 'Verified on our server against Stripe — no webhook needed', 'One price, once. Never charged again for Premium'].map(t => <p key={t} className="flex gap-2 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-xl px-4 py-3"><Check size={16} className="text-red-600 shrink-0 mt-0.5" />{t}</p>)}
      </div>
      {status?.payments?.length > 0 && <div className="mt-6 bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[520px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th className={th}>Amount</th><th className={th}>Status</th><th className={th}>Date</th><th className={th}>Session</th></tr></thead>
        <tbody>{status.payments.map(p => <tr key={p._id || p.stripeCheckoutSessionId} className="border-b border-red-50"><td className={td}>{formatPrice(p.amount)} {p.currency?.toUpperCase()}</td><td className={td}>{p.status}</td><td className={td}>{formatDate(p.createdAt)}</td><td className={`${td} text-xs`}>{p.stripeCheckoutSessionId?.slice(0, 18)}…</td></tr>)}</tbody></table>
      </div>}
    </div>
  );
}
