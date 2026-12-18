import { redirect } from 'next/navigation';
import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import LoginForm from '@/components/forms/LoginForm';
import { getCurrentUser } from '@/lib/auth';
import { googleConfigured } from '@/lib/google';

export const metadata = { title: 'Masuk' };

export default async function LoginPage({ searchParams }) {
  if (await getCurrentUser()) redirect('/dashboard');
  const sp = await searchParams;

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <section className="auth">
        <div className="auth-side">
          <div className="auth-photo" aria-hidden="true" />
          <span className="eyebrow">
            <Icon name="book" /> Perpustakaan Digital
          </span>
          <h1>
            Semua buku,
            <br />
            satu rak digital.
          </h1>
          <p className="lead">
            Masuk untuk meminjam buku, mengelola koleksi, memantau peminjaman, dan mencetak
            laporan — semuanya dalam satu tempat.
          </p>
          <div className="auth-badges">
            <span>
              <Icon name="shield" /> 3 level akses
            </span>
            <span>
              <Icon name="clock" /> Pinjam 3 hari (denda jika terlambat)
            </span>
            <span>
              <Icon name="report" /> Laporan siap cetak
            </span>
          </div>
        </div>

        <LoginForm googleEnabled={googleConfigured()} />
      </section>
    </>
  );
}
