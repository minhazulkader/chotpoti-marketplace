'use client';
import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { btnPrimary, btnGhost } from '@/components/DashboardShell';
export default function PremiumCancel() {
  return (
    <div className="max-w-lg mx-auto text-center py-10">
      <XCircle className="mx-auto text-red-500" size={52} />
      <h1 className="text-2xl font-black mt-4">Checkout cancelled</h1>
      <p className="text-sm text-zinc-500 mt-2">No payment was taken and Premium was not activated. You can try again whenever you are ready.</p>
      <div className="flex flex-wrap justify-center gap-2 mt-6">
        <Link href="/dashboard/vendor/premium" className={btnPrimary}>Try again</Link>
        <Link href="/dashboard/vendor" className={btnGhost}>Back to overview</Link>
      </div>
    </div>
  );
}
