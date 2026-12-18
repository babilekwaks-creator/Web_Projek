'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { logoutAction } from '@/lib/actions';
import { roleLabel } from '@/lib/format';

const MENU = [
  ['/dashboard', 'Beranda', 'home', ['administrator', 'petugas', 'peminjam']],
  ['/buku', 'Data Buku', 'book', ['administrator', 'petugas']],
  ['/pinjam', 'Peminjaman', 'loan', ['peminjam']],
  ['/transaksi', 'Transaksi', 'loan', ['administrator', 'petugas']],
  ['/laporan', 'Laporan', 'report', ['administrator', 'petugas']],
  ['/portofolio', 'Portofolio', 'book', ['peminjam']],
  ['/settings', 'Pengaturan', 'settings', ['administrator', 'petugas', 'peminjam']],
  ['/register', 'Pengguna', 'user-plus', ['administrator']],
];

export default function Shell({ user, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const role = user?.Role ?? '';
  const inisial = user ? String(user.NamaLengkap ?? '').trim().charAt(0).toUpperCase() : '';
  const menu = MENU.filter(([, , , roles]) => roles.includes(role));

  return (
    <>
      <a className="skip" href="#konten">
        Lewati ke konten
      </a>

      <header className="topbar">
        <div className="topbar-in">
          <Link
            className="brand"
            href={user ? '/dashboard' : '/login'}
            aria-label="Perpustakaan Digital"
          >
            <span className="brand-mark">
              <Icon name="book" />
            </span>
            <span className="brand-text">
              Perpustakaan <b>Digital</b>
            </span>
          </Link>

          {user ? (
            <>
              <button
                className="nav-toggle"
                type="button"
                aria-label={open ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={open}
                aria-controls="nav-utama"
                onClick={() => setOpen((v) => !v)}
              >
                <span className="i-menu">
                  <Icon name="menu" />
                </span>
                <span className="i-close">
                  <Icon name="close" />
                </span>
              </button>

              <nav className={`nav${open ? ' open' : ''}`} id="nav-utama" aria-label="Navigasi utama">
                {menu.map(([href, label, icon]) => (
                  <Link
                    key={href}
                    href={href}
                    className={`nav-link${pathname === href ? ' on' : ''}`}
                    aria-current={pathname === href ? 'page' : undefined}
                  >
                    <Icon name={icon} />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>

              <div className="who">
                <Link
                  className="who-profile"
                  href="/settings"
                  title="Buka pengaturan akun"
                  aria-label="Buka pengaturan akun"
                >
                  <span className="avatar" title={user.NamaLengkap}>
                    {user.FotoProfil ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.FotoProfil.startsWith('http') || user.FotoProfil.startsWith('/') ? user.FotoProfil : `/${user.FotoProfil}`}
                        alt=""
                        className="avatar-img"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      inisial
                    )}
                  </span>
                  <span className="who-text">
                    <b>{user.NamaLengkap}</b>
                    <small>{roleLabel(role)}</small>
                  </span>
                </Link>
                <form action={logoutAction}>
                  <button className="btn ghost small" type="submit" title="Keluar dari akun">
                    <Icon name="logout" />
                    <span>Keluar</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="who">
              {pathname === '/login' ? (
                <Link className="btn ghost small" href="/register">
                  <Icon name="user-plus" />
                  <span>Daftar</span>
                </Link>
              ) : (
                <Link className="btn ghost small" href="/login">
                  <Icon name="arrow-right" />
                  <span>Masuk</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      <main id="konten">{children}</main>

      <footer className="footer no-print">
        <div className="footer-in">
          <span className="footer-brand">
            <Icon name="book" /> <b>Perpustakaan Digital</b>{' '}
            <span className="muted">&copy; {new Date().getFullYear()}</span>
          </span>
          <span className="muted">Aplikasi peminjaman buku berbasis Next.js &amp; MySQL.</span>
        </div>
      </footer>
    </>
  );
}
