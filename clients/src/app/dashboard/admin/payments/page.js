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
      <>
      <div className="space-y-3 md:hidden">
        {items.map(p => (
          <div key={p.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">{p.vendorName || p.userName}</p>
                <p className="text-xs text-zinc-500 break-words">{p.userEmail}</p>
              </div>
              <Badge status={p.status} />
            </div>
            <div className="flex items-center justify-between mt-3">
              <span className="font-black">{formatPrice(p.amount)} {p.currency?.toUpperCase()}</span>
              <span className="text-sm font-semibold">{p.premiumActive ? 'Premium active: Yes' : 'Premium active: No'}</span>
            </div>
            <p className="text-xs text-zinc-500 mt-2">{formatDate(p.createdAt)}</p>
            <p className="text-xs text-zinc-500 mt-1 break-all">Stripe session: {p.stripeCheckoutSessionId}{p.stripePaymentIntentId && <span className="block text-zinc-400">PI: {p.stripePaymentIntentId}</span>}</p>
          </div>
        ))}
      </div>
      <div className="hidden md:block bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl overflow-x-auto"><table className="w-full min-w-[860px]"><thead className="border-b border-red-100 dark:border-red-950"><tr><th scope="col" className={th}>Vendor</th><th scope="col" className={th}>Amount</th><th scope="col" className={th}>Status</th><th scope="col" className={th}>Premium active</th><th scope="col" className={th}>Date</th><th scope="col" className={th}>Stripe session</th></tr></thead><tbody>
        {items.map(p => <tr key={p.id} className="border-b border-red-50 last:border-0"><td className={td}>{p.vendorName || p.userName}<p className="text-xs text-zinc-500">{p.userEmail}</p></td><td className={td}>{formatPrice(p.amount)} {p.currency?.toUpperCase()}</td><td className={td}><Badge status={p.status} /></td><td className={td}>{p.premiumActive ? 'Yes' : 'No'}</td><td className={td}>{formatDate(p.createdAt)}</td><td className={`${td} text-xs break-all`}>{p.stripeCheckoutSessionId}{p.stripePaymentIntentId && <p className="text-zinc-400">PI: {p.stripePaymentIntentId}</p>}</td></tr>)}
      </tbody></table></div>
      </>}
    </div>
  );
}
