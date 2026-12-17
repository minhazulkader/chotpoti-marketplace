'use client';
import { Suspense, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Camera, X, Eye, EyeOff } from 'lucide-react';
import { signUp, signIn, signInWithGoogle } from '@/lib/auth-client';
import { uploadImage } from '@/lib/api';

function SignupForm() {
  const router = useRouter(); const params = useSearchParams();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [role, setRole] = useState(params.get('role') === 'vendor' ? 'vendor' : 'user');
  const [imageUrl, setImageUrl] = useState(''); const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const fileRef = useRef(null);
  const input = 'w-full bg-white dark:bg-[#241010] border border-red-100 dark:border-red-900 rounded-xl px-4 py-3 text-base sm:text-sm outline-none focus:ring-2 focus:ring-red-500';

  async function onFile(e) {
    const file = e.target.files?.[0]; if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) return setError('Please choose a JPG, PNG, WebP or GIF image.');
    if (file.size > 5 * 1024 * 1024) return setError('Image must be under 5MB.');
    setPreview(URL.createObjectURL(file)); setUploading(true); setError('');
    try { setImageUrl(await uploadImage(file)); } catch (err) { setError(err.message); setPreview(''); }
    finally { setUploading(false); }
  }
  function removeImage() { setImageUrl(''); setPreview(''); if (fileRef.current) fileRef.current.value = ''; }

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    // role can only be user|vendor here; server re-validates and forces premium=false. Admin is never selectable.
    const { error } = await signUp.email({ name, email, password, image: imageUrl || undefined, role });
    if (error) { setBusy(false); return setError(error.message || 'Signup failed'); }
    // Ensure session is established before routing (image/role already passed through Better Auth signup)
    await signIn.email({ email, password }).catch(() => {});
    router.push('/dashboard'); router.refresh();
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10 sm:py-14">
      <div className="bg-white dark:bg-[#241010] border border-red-100 dark:border-red-950 rounded-3xl p-5 sm:p-7 shadow-sm">
        <h1 className="text-2xl font-black">Create your account</h1>
        <p className="text-sm text-zinc-500 mt-1">Order as a customer, or register as a vendor to sell.</p>
        <button onClick={() => signInWithGoogle('/dashboard')} className="mt-6 w-full border border-zinc-200 dark:border-zinc-700 rounded-full py-3 text-sm font-bold cursor-pointer">Continue with Google</button>
        <div className="flex items-center gap-3 my-5 text-xs text-zinc-400"><span className="flex-1 border-t border-zinc-200 dark:border-zinc-800" />or<span className="flex-1 border-t border-zinc-200 dark:border-zinc-800" /></div>

        <div className="flex items-center gap-4">
          {preview ? <img src={preview} alt="Profile preview" className="w-16 h-16 rounded-full object-cover border-2 border-red-200" /> : <span className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 grid place-items-center text-red-600"><Camera /></span>}
          <div className="text-sm">
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="peer sr-only" id="profile-img" />
            <label htmlFor="profile-img" className="font-bold text-red-600 cursor-pointer rounded peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-red-500 peer-focus-visible:ring-offset-1">{uploading ? 'Uploading…' : preview ? 'Change image' : 'Add profile image (optional)'}</label>
            {preview && <button type="button" onClick={removeImage} aria-label="Remove profile image" className="ml-3 inline-flex min-h-11 items-center gap-1 text-zinc-500"><X size={14} /> Remove</button>}
            <p className="text-xs text-zinc-400 mt-1">JPG, PNG, WebP or GIF · max 5MB</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3 mt-5">
          <div>
            <label htmlFor="signup-name" className="text-xs font-bold text-zinc-500">Full name</label>
            <input id="signup-name" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} placeholder="Full name" className={`${input} mt-1`} />
          </div>
          <div>
            <label htmlFor="signup-email" className="text-xs font-bold text-zinc-500">Email</label>
            <input id="signup-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className={`${input} mt-1`} />
          </div>
          <div>
            <label htmlFor="signup-password" className="text-xs font-bold text-zinc-500">Password</label>
            <div className="relative mt-1">
            <input id="signup-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (min 8 characters)" className={`${input} pr-11`} />
            <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 cursor-pointer">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-500 mb-1.5">I am joining as</p>
            <div className="grid grid-cols-2 gap-2">
              {[{ v: 'user', l: 'Customer' }, { v: 'vendor', l: 'Vendor' }].map(o => (
                <button type="button" key={o.v} aria-pressed={role === o.v} onClick={() => setRole(o.v)} className={`min-h-11 py-2.5 rounded-xl text-sm font-bold border ${role === o.v ? 'bg-red-600 text-white border-red-600' : 'border-red-100 dark:border-red-900'}`}>{o.l}</button>
              ))}
            </div>
            {role === 'vendor' && <p className="text-xs text-zinc-500 mt-2">Vendors unlock product creation with a one-time Premium payment after signup.</p>}
          </div>
          {error && <p role="alert" className="text-sm bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-xl px-3 py-2">{error}</p>}
          <button disabled={busy || uploading} className="w-full bg-gradient-to-r from-red-700 to-red-600 text-white font-bold py-3 rounded-full disabled:opacity-50">{busy ? 'Creating account…' : 'Sign up'}</button>
        </form>
        <p className="text-sm text-center mt-5 text-zinc-500">Already have an account? <Link href="/login" className="text-red-600 font-bold">Log in</Link></p>
      </div>
    </div>
  );
}
export default function SignupPage() { return <Suspense><SignupForm /></Suspense>; }
