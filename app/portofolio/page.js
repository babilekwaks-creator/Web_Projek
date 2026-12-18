import Link from 'next/link';
import ActionForm from '@/components/ActionForm';
import BookCoverBox from '@/components/BookCoverBox';
import BookSynopsis from '@/components/BookSynopsis';
import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import { hapusPortofolioAction } from '@/lib/actions';
import { requireUser } from '@/lib/auth';
import { ensureBookSchema } from '@/lib/db';
import { koleksiPribadi } from '@/lib/queries';

export const metadata = { title: 'Portofolio' };

export default async function PortofolioPage({ searchParams }) {
  const u = await requireUser(['peminjam']);
  const sp = await searchParams;
  await ensureBookSchema();
  const items = await koleksiPribadi(u.UserID);

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Icon name="book" /> Portofolio
          </span>
          <h1>Portofolio saya</h1>
          <p className="lead">Koleksi buku pribadi yang kamu simpan.</p>
        </div>
        <div className="page-actions">
          <Link className="btn" href="/pinjam">
            <Icon name="search" /> Cari buku
          </Link>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="grid">
          {items.map((it) => (
            <article className="card book" key={it.KoleksiID}>
              <BookCoverBox
                bukuId={it.BukuID}
                judul={it.Judul}
                penulis={it.Penulis}
                label="Portofolio"
                coverUrl={it.CoverURL}
              />
              <div className="book-top">
                <span className="badge info">
                  <Icon name="book" /> {Number(it.TahunTerbit)}
                </span>
              </div>
              <p className="book-meta">{it.Penerbit}</p>
              <BookSynopsis text={it.Sinopsis} />
              <div className="book-foot" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                {it.FileDigital ? (
                  <a
                    className="btn small"
                    href={/^https?:\/\//i.test(String(it.FileDigital)) ? it.FileDigital : `/${it.FileDigital}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="book" /> Baca
                  </a>
                ) : null}
                <ActionForm action={hapusPortofolioAction} confirmMessage="Hapus dari portofolio?">
                  <button className="btn small ghost" name="hapus" value={it.KoleksiID}>
                    <Icon name="trash" /> Hapus
                  </button>
                </ActionForm>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="card empty">
          <Icon name="inbox" />
          <p>
            Portofolio masih kosong. Tambahkan buku dari halaman{' '}
            <Link href="/pinjam">Peminjaman</Link>.
          </p>
        </div>
      )}
    </>
  );
}
