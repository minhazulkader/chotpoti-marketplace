'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, signInWithGoogle } from '@/lib/auth-client';
import { Eye, EyeOff } from 'lucide-react';

function LoginForm() {
  const router = useRouter(); const params = useSearchParams();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const input = 'w-full bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-red-500';

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    const { error } = await signIn.email({ email, password });
    setBusy(false);
    if (error) return setError(error.message || 'Login failed');
    router.push(params.get('redirect') || '/dashboard'); router.refresh();
  }
  async function google() { await signInWithGoogle(params.get('redirect') || '/dashboard'); }

  return (
    <div className="max-w-md mx-auto px-4 py-10 sm:py-14">
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-3xl p-5 sm:p-7 shadow-sm">
        <h1 className="text-2xl font-black">Welcome back</h1>
        <p className="text-sm text-zinc-500 mt-1">Log in to order, sell, or manage your dashboard.</p>
        {params.get('error') && <p role="alert" className="mt-4 text-sm bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-xl px-3 py-2">Sign-in failed. Please try again or use email login.</p>}
        <button onClick={google} className="mt-6 w-full border border-zinc-200 dark:border-zinc-700 rounded-full py-3 text-sm font-bold flex items-center justify-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
          <span className="font-black">G</span> Continue with Google
        </button>
        <div className="flex items-center gap-3 my-5 text-xs text-zinc-400"><span className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />or with email<span className="flex-1 border-t border-zinc-200 dark:border-zinc-800" /></div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="login-email" className="text-xs font-bold text-zinc-500">Email</label>
            <input id="login-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className={`${input} mt-1`} />
          </div>
          <div>
            <label htmlFor="login-password" className="text-xs font-bold text-zinc-500">Password</label>
            <div className="relative mt-1">
            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className={`${input} pr-11`} />
            <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 cursor-pointer">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            </div>
          </div>
          {error && <p role="alert" className="text-sm bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-xl px-3 py-2">{error}</p>}
          <button disabled={busy} className="w-full bg-gradient-to-r from-red-700 to-red-600 text-white font-bold py-3 rounded-full disabled:opacity-50">{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="text-sm text-center mt-5 text-zinc-500">No account? <Link href="/signup" className="text-red-600 font-bold">Sign up</Link></p>
      </div>
    </div>
  );
}
export default function LoginPage() { return <Suspense><LoginForm /></Suspense>; }
