import type { Metadata } from 'next';
import './globals.css';

const siteTitle = 'Twenty One Harvest Co. | Rooted in the Desert';
const siteDescription =
  'A small desert herbal farm growing herbs and seasonal produce, with fresh eggs and organically fed, farm-raised chicken.';

export const metadata: Metadata = {
  metadataBase: new URL('https://twentyoneharvestco.com'),
  title: {
    default: siteTitle,
    template: '%s | Twenty One Harvest Co.',
  },
  description: siteDescription,
  applicationName: 'Twenty One Harvest Co.',
  openGraph: {
    type: 'website',
    siteName: 'Twenty One Harvest Co.',
    title: siteTitle,
    description: siteDescription,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
