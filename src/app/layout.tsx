import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Twenty One Harvest Co. | Farmstand',
  description: 'Fresh eggs and whole farm-raised chicken, offered with care from Twenty One Harvest Co.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
