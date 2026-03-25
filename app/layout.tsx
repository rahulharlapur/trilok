import type { Metadata, Viewport } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Trilok - Your Trusted Grocery Store',
  description: 'Shop fresh groceries online at Trilok. Wide selection of fruits, vegetables, dairy, bakery, and more. Fast delivery, great prices, quality guaranteed.',
  keywords: ['grocery', 'online shopping', 'fresh produce', 'vegetables', 'fruits', 'dairy', 'delivery'],
  authors: [{ name: 'Trilok' }],
  openGraph: {
    title: 'Trilok - Your Trusted Grocery Store',
    description: 'Shop fresh groceries online with fast delivery and great prices.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'Trilok',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Trilok - Your Trusted Grocery Store',
    description: 'Shop fresh groceries online with fast delivery and great prices.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <Navbar />
          <div className="flex-1">
            {children}
          </div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
