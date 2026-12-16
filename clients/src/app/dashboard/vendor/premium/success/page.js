'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { btnPrimary, btnGhost } from '@/components/DashboardShell';

function SuccessInner() {
  const params = useSearchParams(); const sessionId = params.get('session_id');
  const { refetch } = useSession();
  const [state, setState] = useState('verifying'); const [message, setMessage] = useState('Verifying your payment with Stripe on our server…');
  const ran = useRef(false);

  async function verify() {
    if (!sessionId) { setState('error'); setMessage('Missing session_id. Please return from Stripe checkout.'); return; }
    setState('verifying'); setMessage('Verifying your payment with Stripe on our server…');
    try {
      const res = await api.post('/api/stripe/verify-payment', { sessionId });
      if (res.premium) { setState('done'); setMessage('Premium activated! You can now add products — no need to log out.'); refetch?.(); }
      else { setState('pending'); setMessage('Payment is still processing. You can safely retry verification.'); }
    } catch (e) { setState('error'); setMessage(`${e.message} — click Retry to verify again.`); }
  }
  useEffect(() => { if (!ran.current) { ran.current = true; verify(); } }, []); // eslint-disable-line

  return (
    <div className="max-w-lg mx-auto text-center py-10">
      {state === 'verifying' && <Loader2 className="mx-auto animate-spin text-red-600" size={44} />}
      {state === 'done' && <CheckCircle2 className="mx-auto text-emerald-500" size={52} />}
      {state === 'error' && <AlertTriangle className="mx-auto text-amber-500" size={48} />}
      {state === 'pending' && <Loader2 className="mx-auto text-amber-500" size={44} />}
      <h1 className="text-2xl font-black mt-4">{state === 'done' ? 'Premium activated' : state === 'error' ? 'Verification needs attention' : 'Confirming payment…'}</h1>
      <p className="text-sm text-zinc-500 mt-2">{message}</p>
      <div className="flex flex-wrap justify-center gap-2 mt-6">
        {state === 'done' && <Link href="/dashboard/vendor/add-product" className={btnPrimary}>Add your first product</Link>}
        {(state === 'error' || state === 'pending') && <button onClick={verify} className={btnPrimary}>Retry verification</button>}
        <Link href="/dashboard/vendor/premium" className={btnGhost}>Premium status</Link>
        <Link href="/dashboard/vendor" className={btnGhost}>Vendor overview</Link>
      </div>
    </div>
  );
}
export default function PremiumSuccess() { return <Suspense><SuccessInner /></Suspense>; }
