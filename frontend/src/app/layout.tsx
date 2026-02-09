import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kiwi Rewards',
  description: 'Gestiona tus recompensas',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
