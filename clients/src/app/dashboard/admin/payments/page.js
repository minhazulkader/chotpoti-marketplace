'use client';
import { useEffect, useState } from 'react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, EmptyState, th, td } from '@/components/DashboardShell';
export default function AdminPayments() {
  const [items, setItems] = useState([]); const [error, setError] = useState('');
  useEffect(() => { api.get('/api/admin/payments').then(setItems).catch(e => setError(e.message)); }, []);
  return (
    <div>
      <PageHeader title="Payment Records" subtitle="Vendor Premium payments verified via Stripe (no webhooks). Premium can only be activated after backend verification." />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      {items.length === 0 ? <EmptyState title="No premium payments yet" text="Verified Stripe payments will be listed here." /> :
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto"><table className="w-full min-w-[860px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th className={th}>Vendor</th><th className={th}>Amount</th><th className={th}>Status</th><th className={th}>Premium active</th><th className={th}>Date</th><th className={th}>Stripe session</th></tr></thead><tbody>
        {items.map(p => <tr key={p.id} className="border-b border-red-50 last:border-0"><td className={td}>{p.vendorName || p.userName}<p className="text-xs text-zinc-500">{p.userEmail}</p></td><td className={td}>{formatPrice(p.amount)} {p.currency?.toUpperCase()}</td><td className={td}><Badge status={p.status} /></td><td className={td}>{p.premiumActive ? 'Yes' : 'No'}</td><td className={td}>{formatDate(p.createdAt)}</td><td className={`${td} text-xs break-all`}>{p.stripeCheckoutSessionId}{p.stripePaymentIntentId && <p className="text-zinc-400">PI: {p.stripePaymentIntentId}</p>}</td></tr>)}
      </tbody></table></div>}
    </div>
  );
}
