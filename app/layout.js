import { Plus_Jakarta_Sans, Source_Serif_4 } from 'next/font/google';
import Shell from '@/components/Shell';
import { getCurrentUser } from '@/lib/auth';
import './theme.css';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const serif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'Perpustakaan Digital',
    template: '%s · Perpustakaan Digital',
  },
  description:
    'Aplikasi peminjaman buku perpustakaan dengan katalog, portofolio, transaksi, dan laporan.',
};

export const viewport = {
  themeColor: '#1f6a5a',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();

  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <Shell user={user}>{children}</Shell>
      </body>
    </html>
  );
}
