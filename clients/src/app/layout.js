import { Suspense } from 'react';
import { Flame } from 'lucide-react';
import { Archivo } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo' });
export const metadata = { title: 'Chotpoti — Chotpoti & Fuska Marketplace', description: 'Order fresh chotpoti and fuska from local vendors near you.' };
export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fff7ed' },
    { media: '(prefers-color-scheme: dark)', color: '#170808' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-orange-50 text-zinc-900 dark:bg-[#170808] dark:text-zinc-100 antialiased">
        <Providers>
          <Suspense fallback={<header className="sticky top-0 z-40 bg-white/85 dark:bg-[#170808]/85 border-b border-red-100 dark:border-red-950"><div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center"><span className="flex items-center gap-2 font-black text-xl tracking-tight"><span className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-700 via-red-600 to-orange-500 text-white grid place-items-center shadow-lg shadow-red-900/20"><Flame size={20} /></span>Chotpoti<span className="text-red-600">.</span></span></div></header>}>
            <Navbar />
          </Suspense>
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
