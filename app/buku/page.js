import Link from 'next/link';
import ActionForm from '@/components/ActionForm';
import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import StokControl from '@/components/StokControl';
import BookForm from '@/components/forms/BookForm';
import { deleteBukuAction, setStokAction } from '@/lib/actions';
import { requireUser } from '@/lib/auth';
import { ensureBookSchema } from '@/lib/db';
import { allBuku, allKategori, findBuku, kategoriIds } from '@/lib/queries';

export const metadata = { title: 'Data Buku' };

export default async function BukuPage({ searchParams }) {
  await requireUser(['administrator', 'petugas']);
  const sp = await searchParams;
  const cari = String(sp.cari ?? '').trim();
  await ensureBookSchema();

  const editId = Number(sp.edit ?? 0);
  const edit = editId ? await findBuku(editId) : null;
  const terpilih = edit ? await kategoriIds(edit.BukuID) : [];
  const kategori = await allKategori();
  const daftar = await allBuku(cari);
  const baseUrl = '/buku' + (cari !== '' ? `?cari=${encodeURIComponent(cari)}` : '');

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Icon name="book" /> Koleksi
          </span>
          <h1>Data buku</h1>
          <p className="lead">Tambah, ubah, dan rapikan koleksi perpustakaan.</p>
        </div>
        <div className="page-actions">
          <span className="badge info">
            <Icon name="book" /> {daftar.length} judul ditampilkan
          </span>
        </div>
      </div>

      <div className="split">
        <BookForm
          buku={edit}
          kategori={kategori}
          terpilih={terpilih}
          nextUrl={baseUrl}
          key={edit ? `edit-${edit.BukuID}` : 'baru'}
        />

        <div>
          <form className="search" method="get">
            <span className="search-ico">
              <Icon name="search" />
            </span>
            <input
              name="cari"
              placeholder="Cari judul, penulis, atau penerbit"
              defaultValue={cari}
            />
            <button className="btn">Cari</button>
            {cari !== '' ? (
              <Link className="btn ghost" href="/buku">
                Reset
              </Link>
            ) : null}
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Penulis</th>
                  <th>Penerbit</th>
                  <th>Tahun</th>
                  <th>Stok</th>
                  <th>Digital</th>
                  <th>Kategori</th>
                  <th className="ta-r">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftar.map((b) => (
                  <tr key={b.BukuID}>
                    <td>
                      <b>{b.Judul}</b>
                    </td>
                    <td>{b.Penulis}</td>
                    <td>{b.Penerbit}</td>
                    <td>{Number(b.TahunTerbit)}</td>
                    <td>
                      <form action={setStokAction} className="stok-control">
                        <input type="hidden" name="next" value={baseUrl} />
                        <StokControl bukuId={b.BukuID} judul={b.Judul} defaultValue={Number(b.Stok ?? 1)} />
                      </form>
                    </td>
                    <td>
                      {b.FileDigital ? (
                        <a
                          className="badge ok"
                          href={/^https?:\/\//i.test(String(b.FileDigital)) ? b.FileDigital : `/${b.FileDigital}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Buka file digital"
                        >
                          <Icon name="book" /> PDF
                        </a>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                    <td>
                      {b.Kategori ? (
                        String(b.Kategori)
                          .split(', ')
                          .map((kat) => (
                            <span className="badge muted" key={kat}>
                              {kat}
                            </span>
                          ))
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                    <td className="ta-r">
                      <div className="act">
                        <Link
                          className="icon-btn"
                          href={`/buku?edit=${b.BukuID}${cari !== '' ? `&cari=${encodeURIComponent(cari)}` : ''}`}
                          title="Ubah buku"
                          aria-label={`Ubah ${b.Judul}`}
                        >
                          <Icon name="edit" />
                        </Link>
                        <ActionForm
                          action={deleteBukuAction}
                          confirmMessage="Hapus buku ini?"
                        >
                          <input type="hidden" name="next" value={baseUrl} />
                          <button
                            className="icon-btn danger"
                            name="hapus"
                            value={b.BukuID}
                            title="Hapus buku"
                            aria-label={`Hapus ${b.Judul}`}
                          >
                            <Icon name="trash" />
                          </button>
                        </ActionForm>
                      </div>
                    </td>
                  </tr>
                ))}
                {daftar.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="empty">
                        <Icon name="inbox" />
                        <p>
                          {cari !== ''
                            ? 'Tidak ada buku yang cocok dengan pencarian.'
                            : 'Belum ada buku. Tambahkan lewat formulir di samping.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
