import { Archivo } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo' });
export const metadata = { title: 'Chotpoti — Chotpoti & Fuska Marketplace', description: 'Order fresh chotpoti and fuska from local vendors near you.' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-orange-50 text-zinc-900 dark:bg-[#170808] dark:text-zinc-100 antialiased">
        <Providers>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
