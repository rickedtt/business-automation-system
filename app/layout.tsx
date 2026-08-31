import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: 'Hearth & Hammer | Service Request Automation Demo',
  description: 'A local-first business automation demo for a neighborhood home repair service.',
  openGraph: {
    title: 'Hearth & Hammer | Home repair, handled.',
    description: 'See a service request become an organized lead, safe message previews, and a scheduled follow-up.',
    type: 'website',
    images: [{ url: '/og.png', width: 1731, height: 909, alt: 'Hearth & Hammer — Home repair, handled.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hearth & Hammer | Home repair, handled.',
    description: 'A polished local-first business automation portfolio demo.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
