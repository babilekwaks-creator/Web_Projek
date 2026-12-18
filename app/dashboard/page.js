import ActionForm from '@/components/ActionForm';
import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import StatusBadge from '@/components/StatusBadge';
import { kembaliAction } from '@/lib/actions';
import { requireUser } from '@/lib/auth';
import { fmtRupiah, fmtTanggal, hitungDenda, roleLabel, teksTempo, todayISO } from '@/lib/format';
import {
  hitungStatistik,
  peminjamanMilik,
  peminjamanTerbaru,
} from '@/lib/queries';
import Link from 'next/link';

export const metadata = { title: 'Beranda' };

const DESKRIPSI = {
  administrator:
    'Kelola koleksi buku, pengguna, dan laporan peminjaman perpustakaan dari satu tempat.',
  petugas: 'Kelola data buku dan pantau laporan peminjaman perpustakaan.',
  peminjam: 'Jelajahi katalog dan pinjam buku favoritmu. Batas peminjaman 3 hari, keterlambatan dikenakan denda.',
};

export default async function DashboardPage({ searchParams }) {
  const u = await requireUser();
  const sp = await searchParams;
  const h = await hitungStatistik();
  const isStaff = u.Role !== 'peminjam';

  const riwayat = isStaff ? await peminjamanTerbaru(6) : await peminjamanMilik(u.UserID);
  const aktifSaya = [];
  let terlambatSaya = 0;
  let totalDendaSaya = 0;
  if (!isStaff) {
    for (const p of riwayat) {
      const st = p.StatusPeminjaman ?? '';
      if (['Dipinjam', 'Menunggu Konfirmasi', 'Menunggu Pengembalian'].includes(st)) {
        aktifSaya.push(p);
      }
      if (st === 'Dipinjam') {
        const denda = hitungDenda(p.TanggalPengembalian);
        if (denda > 0) {
          terlambatSaya += 1;
          totalDendaSaya += denda;
        }
      } else if (st === 'Dikembalikan') {
        totalDendaSaya += hitungDenda(p.TanggalPengembalian, p.TanggalDikembalikan);
      }
    }
  }

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <section className="hero">
        <div>
          <span className="eyebrow">
            <Icon name={isStaff ? 'shield' : 'book'} /> {roleLabel(u.Role)}
          </span>
          <h1>Halo, {u.NamaLengkap}</h1>
          <p className="lead">{DESKRIPSI[u.Role] ?? ''}</p>
        </div>
        <div className="hero-actions">
          {isStaff ? (
            <>
              <Link className="btn" href="/buku">
                <Icon name="book" /> Kelola buku
              </Link>
              <Link className="btn ghost" href="/laporan">
                <Icon name="report" /> Lihat laporan
              </Link>
            </>
          ) : (
            <Link className="btn" href="/pinjam">
              <Icon name="search" /> Jelajahi katalog
            </Link>
          )}
        </div>
      </section>

      <div className="stats">
        {isStaff ? (
          <>
            <div className="stat">
              <div className="stat-icon">
                <Icon name="book" />
              </div>
              <b>{Number(h.buku)}</b>
              <small>Judul buku</small>
            </div>
            <div className="stat warn">
              <div className="stat-icon">
                <Icon name="loan" />
              </div>
              <b>{Number(h.aktif)}</b>
              <small>Sedang dipinjam</small>
            </div>
            <div className={`stat${Number(h.terlambat) > 0 ? ' bad' : ''}`}>
              <div className="stat-icon">
                <Icon name="clock" />
              </div>
              <b>{Number(h.terlambat)}</b>
              <small>Terlambat dikembalikan</small>
            </div>
            <div className="stat">
              <div className="stat-icon">
                <Icon name="users" />
              </div>
              <b>{Number(h.pengguna)}</b>
              <small>Pengguna terdaftar</small>
            </div>
          </>
        ) : (
          <>
            <div className="stat">
              <div className="stat-icon">
                <Icon name="book" />
              </div>
              <b>{Number(h.buku)}</b>
              <small>Judul di rak</small>
            </div>
            <div className="stat warn">
              <div className="stat-icon">
                <Icon name="loan" />
              </div>
              <b>{aktifSaya.length}</b>
              <small>Peminjaman aktif</small>
            </div>
            <div className={`stat${terlambatSaya > 0 ? ' bad' : ''}`}>
              <div className="stat-icon">
                <Icon name="clock" />
              </div>
              <b>{terlambatSaya}</b>
              <small>Terlambat dikembalikan</small>
            </div>
            <div className={`stat${totalDendaSaya > 0 ? ' bad' : ''}`}>
              <div className="stat-icon">
                <Icon name="alert" />
              </div>
              <b>{fmtRupiah(totalDendaSaya)}</b>
              <small>Total denda</small>
            </div>
          </>
        )}
      </div>

      {isStaff ? (
        <>
          <div className="section-head">
            <h2>Aktivitas peminjaman terbaru</h2>
            <Link href="/laporan">
              Buka laporan <Icon name="arrow-right" />
            </Link>
          </div>

          {riwayat.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Peminjam</th>
                    <th>Buku</th>
                    <th>Tanggal pinjam</th>
                    <th>Jatuh tempo</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayat.map((p) => (
                    <tr key={p.PeminjamanID}>
                      <td>{p.NamaLengkap}</td>
                      <td>
                        <b>{p.Judul}</b>
                      </td>
                      <td>{fmtTanggal(p.TanggalPeminjaman)}</td>
                      <td>{fmtTanggal(p.TanggalPengembalian)}</td>
                      <td>
                        <StatusBadge row={p} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card empty">
              <Icon name="inbox" />
              <p>Belum ada peminjaman. Aktivitas terbaru akan muncul di sini.</p>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="section-head">
            <h2>Peminjaman aktif</h2>
            <Link href="/pinjam">
              Lihat semua &amp; katalog <Icon name="arrow-right" />
            </Link>
          </div>

          {aktifSaya.length > 0 ? (
            <div className="loan-list">
              {aktifSaya.map((p) => (
                <div className="loan-item" key={p.PeminjamanID}>
                  <div>
                    <b>{p.Judul}</b>
                    <small>
                      {p.Penulis ?? ''} · Jatuh tempo {fmtTanggal(p.TanggalPengembalian)}
                      {p.StatusPeminjaman === 'Dipinjam' ? ` · ${teksTempo(p.TanggalPengembalian)}` : ''}
                    </small>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <StatusBadge row={p} />
                    {p.StatusPeminjaman === 'Dipinjam' ? (
                      <ActionForm action={kembaliAction} confirmMessage="Ajukan pengembalian buku ini? Pengembalian akan menunggu konfirmasi admin/petugas.">
                        <input type="hidden" name="next" value="/dashboard" />
                        <button className="btn small ghost" name="kembali" value={p.PeminjamanID} type="submit">
                          <Icon name="check" /> Kembalikan
                        </button>
                      </ActionForm>
                    ) : p.StatusPeminjaman === 'Menunggu Konfirmasi' ? (
                      <small className="muted">Menunggu konfirmasi</small>
                    ) : (
                      <small className="muted">Menunggu konfirmasi pengembalian</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card empty">
              <Icon name="book" />
              <p>
                Belum ada buku yang dipinjam. <Link href="/pinjam">Jelajahi katalog</Link> untuk
                mulai meminjam.
              </p>
            </div>
          )}

          <div className="section-head" style={{ marginTop: 28 }}>
            <h2>Riwayat peminjaman saya</h2>
            <Link href="/pinjam">
              Buka halaman peminjaman <Icon name="arrow-right" />
            </Link>
          </div>

          {riwayat.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Buku</th>
                    <th>Tgl pinjam</th>
                    <th>Jatuh tempo</th>
                    <th>Dikembalikan</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayat.map((p) => (
                    <tr key={p.PeminjamanID}>
                      <td>
                        <b>{p.Judul}</b>
                        <br />
                        <small className="muted">{p.Penulis ?? ''}</small>
                      </td>
                      <td>{fmtTanggal(p.TanggalPeminjaman)}</td>
                      <td>{fmtTanggal(p.TanggalPengembalian)}</td>
                      <td>{fmtTanggal(p.TanggalDikembalikan)}</td>
                      <td>
                        <StatusBadge row={p} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card empty">
              <Icon name="inbox" />
              <p>Belum ada riwayat peminjaman.</p>
            </div>
          )}
        </>
      )}
    </>
  );
}
