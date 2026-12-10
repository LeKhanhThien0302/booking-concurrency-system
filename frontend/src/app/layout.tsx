import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Booking Concurrency System',
  description: 'Hệ thống đặt chỗ xử lý đồng thời với Next.js, Express và PostgreSQL',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
