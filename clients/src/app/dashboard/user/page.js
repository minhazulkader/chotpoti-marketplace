'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, StatCard, EmptyState } from '@/components/DashboardShell';

export default function UserOverview() {
  const [stats, setStats] = useState(null); const [orders, setOrders] = useState([]);
  useEffect(() => { api.get('/api/dashboard/stats').then(setStats).catch(() => {}); api.get('/api/orders/my').then(setOrders).catch(() => {}); }, []);
  return (
    <div>
      <PageHeader title="Overview" subtitle="Your orders at a glance." />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total orders" value={stats?.totalOrders} icon={ShoppingBag} />
        <StatCard label="Pending" value={stats?.pendingOrders} icon={Clock} />
        <StatCard label="Accepted" value={stats?.acceptedOrders} icon={CheckCircle2} />
        <StatCard label="Cancelled" value={stats?.cancelledOrders} icon={XCircle} />
      </div>
      <h2 className="font-black text-lg mt-8 mb-3">Recent orders</h2>
      {orders.length === 0 ? <EmptyState title="No orders yet" text="Browse chotpoti and fuska and place your first order." /> :
        <div className="space-y-3">{orders.slice(0, 5).map(o => (
          <div key={o.id} className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-2xl p-4 flex flex-wrap items-center gap-4">
            {o.productImage ? <img src={o.productImage} alt="" className="w-14 h-14 rounded-xl object-cover" /> : <span className="w-14 h-14 rounded-xl bg-red-100 grid place-items-center font-black text-red-700">{o.productName?.[0]}</span>}
            <div className="flex-1 min-w-40"><p className="font-bold">{o.productName}</p><p className="text-xs text-zinc-500">{o.vendorName} · {formatDate(o.createdAt)} · ×{o.quantity}</p></div>
            <span className="font-black">{formatPrice(o.totalAmount)}</span><Badge status={o.status} />
          </div>))}</div>}
      <Link href="/dashboard/user/orders" className="inline-block mt-4 text-sm font-bold text-red-600">View all my orders</Link>
    </div>
  );
}
