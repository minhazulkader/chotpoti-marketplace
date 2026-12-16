'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { api } from '@/lib/api';
export default function DashboardIndex() {
  const router = useRouter(); const { data: session, isPending } = useSession();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace('/login?redirect=/dashboard'); return; }
    api.get('/api/users/me').then(me => router.replace(me.role === 'vendor' ? '/dashboard/vendor' : me.role === 'admin' ? '/dashboard/admin' : '/dashboard/user')).catch(() => router.replace('/dashboard/user'));
  }, [isPending, session?.user?.id]); // eslint-disable-line
  return <p className="text-sm text-zinc-500 py-10">Opening your dashboard…</p>;
}
