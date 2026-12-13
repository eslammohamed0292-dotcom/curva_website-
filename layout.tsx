import type { Metadata, Viewport } from 'next';
import { Jost, Hanken_Grotesk } from 'next/font/google';
import './globals.css';
import { siteUrl } from '@/lib/format';

const display = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-display', display: 'swap' });
const body = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'CURVA', template: '%s | CURVA' },
  description: 'Considered essentials in heavyweight fabrics: hoodies, t-shirts, shirts, trousers and jackets.',
  openGraph: { type: 'website', siteName: 'CURVA' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
