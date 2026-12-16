'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, CheckCircle2, Clock, Inbox, Crown, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader, StatCard, btnPrimary } from '@/components/DashboardShell';

export default function VendorOverview() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/api/dashboard/stats').then(setS).catch(() => {}); }, []);
  return (
    <div>
      <PageHeader title="Vendor Overview" subtitle="Your products, orders, and premium status." action={!s?.premium ? <Link href="/dashboard/vendor/premium" className={btnPrimary}><Crown size={16} /> Get Premium</Link> : undefined} />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total products" value={s?.totalProducts} icon={Package} />
        <StatCard label="Approved" value={s?.approved} icon={CheckCircle2} />
        <StatCard label="Pending approval" value={s?.pending} icon={Clock} />
        <StatCard label="Incoming orders" value={s?.orders} icon={Inbox} />
        <StatCard label="Pending orders" value={s?.pendingOrders} icon={Clock} />
        <StatCard label="Accepted orders" value={s?.acceptedOrders} icon={CheckCircle2} />
        <StatCard label="Completed" value={s?.completedOrders} icon={CheckCircle2} />
        <StatCard label="Cancelled" value={s?.cancelledOrders} icon={Inbox} />
      </div>
      {!s?.premium && s && <div className="mt-6 rounded-2xl bg-gradient-to-r from-red-800 to-orange-600 text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div><p className="font-black text-lg">Premium required to add products</p><p className="text-sm text-red-100/90">One-time payment unlocks product creation for life. No subscription.</p></div>
        <Link href="/dashboard/vendor/premium" className="bg-white text-red-800 font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1">Upgrade now <ArrowRight size={15} /></Link>
      </div>}
    </div>
  );
}
