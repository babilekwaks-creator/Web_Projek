import Link from 'next/link';
import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import BookCoverBox from '@/components/BookCoverBox';
import BookSynopsis from '@/components/BookSynopsis';
import { pinjamAction, tambahPortofolioAction } from '@/lib/actions';
import { requireUser } from '@/lib/auth';
import { ensureBookSchema } from '@/lib/db';
import { allBuku, allKategori, peminjamanMilik } from '@/lib/queries';

export const metadata = { title: 'Peminjaman' };

export default async function PinjamPage({ searchParams }) {
  const u = await requireUser(['peminjam']);
  const sp = await searchParams;
  const cari = String(sp.cari ?? '').trim();
  const kategoriId = Number(sp.kategori ?? 0) || 0;

  await ensureBookSchema();
  const [buku, kategoriList] = await Promise.all([allBuku(cari, kategoriId), allKategori()]);
  const riwayat = await peminjamanMilik(u.UserID);
  const aktif = riwayat.filter((p) => ['Dipinjam', 'Menunggu Konfirmasi', 'Menunggu Pengembalian'].includes(p.StatusPeminjaman ?? ''));

  // Satu buku bisa punya lebih dari satu riwayat. Pakai status paling lanjut
  // agar label katalog tidak salah menyebut "sedang dipinjam" saat masih menunggu acc.
  const prioritas = { 'Menunggu Konfirmasi': 1, 'Menunggu Pengembalian': 2, Dipinjam: 3 };
  const statusPinjamSaya = new Map();
  for (const p of aktif) {
    const bukuId = Number(p.BukuID);
    const urutan = prioritas[p.StatusPeminjaman] ?? 0;
    const lama = statusPinjamSaya.get(bukuId);
    if (!lama || urutan > lama.urutan) {
      statusPinjamSaya.set(bukuId, { status: p.StatusPeminjaman, urutan });
    }
  }

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Icon name="book" /> Katalog Digital
          </span>
          <h1>Katalog buku digital</h1>
          <p className="lead">Baca buku digital langsung, atau pinjam buku fisik (maks. 3 hari, keterlambatan dikenakan denda). Status peminjaman bisa dilihat di Beranda.</p>
        </div>
        <div className="page-actions">
          <span className={`badge ${aktif.length > 0 ? 'warn' : 'ok'}`}>
            <Icon name="book" /> {aktif.length} peminjaman aktif
          </span>
        </div>
      </div>

      <h2 className="section-title">Katalog buku</h2>

      <form className="search" method="get" style={{ maxWidth: 860, alignItems: 'flex-end' }}>
        <label style={{ flex: '1 1 260px', margin: 0 }}>
          <span className="muted" style={{ display: 'block', marginBottom: 6, fontSize: '.82rem' }}>Cari buku</span>
          <div style={{ position: 'relative' }}>
            <span className="search-ico" style={{ top: 13 }}>
              <Icon name="search" />
            </span>
            <input
              name="cari"
              placeholder="Judul, penulis, atau penerbit"
              defaultValue={cari}
              style={{ paddingLeft: 41, marginTop: 0 }}
            />
          </div>
        </label>
        <label style={{ flex: '0 1 220px', margin: 0, minWidth: 180 }}>
          <span className="muted" style={{ display: 'block', marginBottom: 6, fontSize: '.82rem' }}>Kategori</span>
          <select name="kategori" defaultValue={kategoriId || ''} style={{ marginTop: 0 }}>
            <option value="">Semua kategori</option>
            {kategoriList.map((k) => (
              <option key={k.KategoriID} value={k.KategoriID}>{k.NamaKategori}</option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">Cari</button>
        {(cari !== '' || kategoriId > 0) ? (
          <Link className="btn ghost" href="/pinjam">
            Reset
          </Link>
        ) : null}
      </form>

      <div className="grid">
        {buku.map((b) => {
          const stok = Number(b.Stok ?? 0);
          const statusSaya = statusPinjamSaya.get(Number(b.BukuID))?.status ?? '';
          const sedangDipinjamSaya = statusSaya !== '';
          const labelStatusSaya =
            statusSaya === 'Menunggu Konfirmasi'
              ? 'Menunggu konfirmasi'
              : statusSaya === 'Menunggu Pengembalian'
                ? 'Menunggu pengembalian'
                : 'Sedang Anda pinjam';
          const kelasStatusSaya = statusSaya === 'Menunggu Pengembalian' ? 'info' : 'warn';
          const stokHabis = stok <= 0;
          const tidakBisaPinjam = sedangDipinjamSaya || stokHabis;
          const kategoriUtama = b.Kategori ? String(b.Kategori).split(', ')[0] : 'Tanpa kategori';

          return (
            <article className="card book" key={b.BukuID}>
              <BookCoverBox
                bukuId={b.BukuID}
                judul={b.Judul}
                penulis={b.Penulis}
                label={kategoriUtama}
                coverUrl={b.CoverURL}
              />
              <div className="book-top">
                {sedangDipinjamSaya ? (
                  <span className={`badge ${kelasStatusSaya}`}>
                    <Icon name="clock" /> {labelStatusSaya}
                  </span>
                ) : (
                  <span className={`badge ${stokHabis ? 'bad' : stok <= 2 ? 'warn' : 'ok'}`}>
                    {stokHabis ? (
                      <>
                        <Icon name="alert" /> Stok habis
                      </>
                    ) : (
                      <>
                        <Icon name="book" /> Stok: {stok}
                      </>
                    )}
                  </span>
                )}
                <span className="book-year">{Number(b.TahunTerbit)}</span>
              </div>
              <p className="book-meta">{b.Penerbit}</p>
              <p className="book-cat">{b.Kategori || 'Tanpa kategori'}</p>
              <BookSynopsis text={b.Sinopsis} />
              <div className="book-foot" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                {b.FileDigital ? (
                  <a
                    className="btn"
                    href={/^https?:\/\//i.test(String(b.FileDigital)) ? b.FileDigital : `/${b.FileDigital}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Buka buku digital"
                  >
                    <Icon name="book" /> Baca digital
                  </a>
                ) : null}
                <form action={pinjamAction}>
                  <button
                    className={`btn${tidakBisaPinjam ? ' ghost' : (b.FileDigital ? ' ghost' : '')}`}
                    name="pinjam"
                    value={b.BukuID}
                    disabled={tidakBisaPinjam}
                    title={statusSaya ? `Buku ini: ${labelStatusSaya.toLowerCase()}` : undefined}
                  >
                    {sedangDipinjamSaya ? (
                      <>
                        <Icon name="clock" /> {labelStatusSaya}
                      </>
                    ) : stokHabis ? (
                      <>
                        <Icon name="alert" /> Stok habis
                      </>
                    ) : (
                      <>
                        <Icon name="check" /> Pinjam fisik
                      </>
                    )}
                  </button>
                </form>
                <form action={tambahPortofolioAction}>
                  <button className="btn ghost" name="tambah_porto" value={b.BukuID} title="Tambah ke portofolio">
                    <Icon name="plus" /> Portofolio
                  </button>
                </form>
              </div>
            </article>
          );
        })}
        {buku.length === 0 ? (
          <div className="card empty" style={{ gridColumn: '1/-1' }}>
            <Icon name="inbox" />
            <p>Buku tidak ditemukan. Coba kata kunci lain.</p>
          </div>
        ) : null}
      </div>
    </>
  );
}
