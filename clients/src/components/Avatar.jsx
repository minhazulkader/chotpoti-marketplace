'use client';
import { useEffect, useState } from 'react';

// Avatar for user profile images (Google lh3.googleusercontent.com or ImgBB).
// Google hotlinks can intermittently fail (403/429 by referer/IP), so:
//  - referrerPolicy="no-referrer" avoids referer-based blocking, and
//  - onError falls back to the initial-letter avatar instead of a broken image.
export default function Avatar({ src, name, className = 'w-9 h-9', textClassName = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  const initial = (name?.trim()?.[0] || '?').toUpperCase();
  if (!src || failed) {
    return <span className={`${className} rounded-full bg-red-600 text-white grid place-items-center font-bold shrink-0 ${textClassName}`} aria-label={name || 'User'}>{initial}</span>;
  }
  return <img src={src} alt={name || ''} referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`${className} rounded-full object-cover shrink-0`} />;
}
