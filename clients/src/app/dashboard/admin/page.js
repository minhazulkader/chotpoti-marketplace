'use client';
import { useEffect, useState } from 'react';
import { Users, Store, Crown, Package, Clock, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader, StatCard } from '@/components/DashboardShell';
export default function AdminOverview() {
  const [s, setS] = useState(null); const [error, setError] = useState('');
  useEffect(() => { api.get('/api/admin/stats').then(setS).catch(e => setError(e.message)); }, []);
  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="Marketplace at a glance — live counts from MongoDB." />
      {error && <p className="mb-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 rounded-xl px-4 py-3">{error}</p>}
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label="Total registered users" value={s?.users} icon={Users} />
        <StatCard label="Vendors" value={s?.vendors} icon={Store} />
        <StatCard label="Customers" value={s?.customers} icon={Users} />
        <StatCard label="Premium vendors" value={s?.premiumVendors} icon={Crown} />
        <StatCard label="Total products" value={s?.products} icon={Package} />
        <StatCard label="Pending approvals" value={s?.pendingProducts} icon={Clock} />
        <StatCard label="Total orders" value={s?.orders} icon={ShoppingBag} />
        <StatCard label="Pending orders" value={s?.pendingOrders} icon={Clock} />
        <StatCard label="Completed orders" value={s?.completedOrders} icon={CheckCircle2} />
      </div>
    </div>
  );
}
