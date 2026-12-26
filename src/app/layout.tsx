import type { Metadata } from 'next';
import { Cutive_Mono, EB_Garamond } from 'next/font/google';
import './globals.css';

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-eb-garamond',
  display: 'block',
});

const cutiveMono = Cutive_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-cutive-mono',
  display: 'block',
});

export const metadata: Metadata = {
  title: 'ROHITH M',
  description: 'Rohith M.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${ebGaramond.variable} ${cutiveMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
