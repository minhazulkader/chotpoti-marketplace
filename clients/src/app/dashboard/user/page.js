'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { api, formatPrice, formatDate, Badge } from '@/lib/api';
import { PageHeader, StatCard, EmptyState } from '@/components/DashboardShell';

export default function UserOverview() {
  const [stats, setStats] = useState(null); const [orders, setOrders] = useState([]);
  const pollInFlightRef = useRef(false); const mountedRef = useRef(false);
  // silent=true is used by background polling: it skips overlapping requests
  // and keeps the last successfully fetched stats/orders on any failure.
  async function load(silent = false) {
    if (silent && pollInFlightRef.current) return;
    pollInFlightRef.current = true;
    try {
      const [statsRes, ordersRes] = await Promise.allSettled([api.get('/api/dashboard/stats'), api.get('/api/orders/my')]);
      if (!mountedRef.current) return;
      if (statsRes.status === 'fulfilled') setStats(statsRes.value);
      if (ordersRes.status === 'fulfilled') setOrders(ordersRes.value);
    } finally { pollInFlightRef.current = false; }
  }
  useEffect(() => {
    mountedRef.current = true;
    load();
    let intervalId = null;
    const startPolling = () => {
      if (intervalId) return;
      intervalId = setInterval(() => { if (!document.hidden) load(true); }, 5000);
    };
    const stopPolling = () => { if (intervalId) { clearInterval(intervalId); intervalId = null; } };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') { load(true); startPolling(); }
      else stopPolling();
    };
    startPolling();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { mountedRef.current = false; stopPolling(); document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, []);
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
