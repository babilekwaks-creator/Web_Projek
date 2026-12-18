'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { saveBukuAction } from '@/lib/actions';
import Icon from '../Icon';

export default function BookForm({ buku, kategori, terpilih, nextUrl }) {
  const [state, formAction, pending] = useActionState(saveBukuAction, { error: '' });
  const judul = buku ? 'Ubah buku' : 'Tambah buku';
  const tahunMaks = new Date().getFullYear() + 1;
  const coverUrl = String(buku?.CoverURL ?? '');
  const coverTampil = /^https?:\/\//i.test(coverUrl) ? coverUrl : '';
  const fileDigital = String(buku?.FileDigital ?? '');
  const fileDigitalTampil = /^https?:\/\//i.test(fileDigital) ? fileDigital : '';

  function clampStok(e) {
    const el = e.currentTarget;
    if (el.value === '') return;
    const n = Number(el.value);
    if (!Number.isFinite(n)) { el.value = ''; return; }
    if (n > 100) el.value = '100';
    if (n < 0) el.value = '0';
  }

  return (
    <form action={formAction} className="card form-sticky">
      <h2>{judul}</h2>

      {state?.error ? (
        <div className="flash error" style={{ marginBottom: 16 }} role="alert">
          <Icon name="alert" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <input type="hidden" name="id" value={buku?.BukuID ?? ''} />
      <input type="hidden" name="next" value={nextUrl} />
      {buku ? <input type="hidden" name="cover_lama" value={coverUrl} /> : null}
      {buku ? <input type="hidden" name="file_digital_lama" value={fileDigital} /> : null}

      <label>
        Judul
        <input name="judul" required defaultValue={buku?.Judul ?? ''} placeholder="Contoh: Laskar Pelangi" />
      </label>
      <label>
        Penulis
        <input name="penulis" required defaultValue={buku?.Penulis ?? ''} placeholder="Nama penulis" />
      </label>
      <label>
        Penerbit
        <input name="penerbit" required defaultValue={buku?.Penerbit ?? ''} placeholder="Nama penerbit" />
      </label>
      <label>
        Tahun terbit
        <input
          type="number"
          name="tahun"
          min="1000"
          max={tahunMaks}
          required
          defaultValue={buku?.TahunTerbit ?? ''}
          placeholder={String(new Date().getFullYear())}
        />
      </label>
      <label>
        Stok (maks. 100)
        <input
          type="number"
          name="stok"
          min="0"
          max="100"
          required
          defaultValue={buku?.Stok ?? 1}
          onInput={clampStok}
          onBlur={clampStok}
        />
      </label>
      <label>
        Upload cover (opsional)
        <input type="file" name="cover_file" accept="image/jpeg,image/png,image/webp" />
      </label>
      <label>
        atau URL cover (opsional)
        <input type="url" name="cover_url" defaultValue={coverTampil} placeholder="https://..." />
      </label>
      <p className="muted" style={{ margin: '-.25rem 0 .35rem' }}>
        Format JPG, PNG, atau WebP. Maksimal 2 MB.
      </p>

      <label>
        Upload file buku digital / PDF (opsional)
        <input type="file" name="file_digital" accept="application/pdf,.pdf" />
      </label>
      <label>
        atau URL file digital / baca online (opsional)
        <input type="url" name="file_digital_url" defaultValue={fileDigitalTampil} placeholder="https://... (link PDF atau halaman baca)" />
      </label>
      {fileDigital && !/^https?:\/\//i.test(fileDigital) ? (
        <p className="muted" style={{ margin: '-.25rem 0 .35rem' }}>
          File digital saat ini: <a href={`/${fileDigital}`} target="_blank" rel="noreferrer">{fileDigital.split('/').pop()}</a>
        </p>
      ) : null}
      <p className="muted" style={{ margin: '-.25rem 0 .35rem' }}>
        Format PDF. Maksimal 20 MB. Isi untuk menjadikan buku ini sebagai buku digital yang bisa dibaca.
      </p>

      <label>
        Sinopsis (opsional)
        <textarea
          name="sinopsis"
          rows={5}
          maxLength={3000}
          defaultValue={buku?.Sinopsis ?? ''}
          placeholder="Ringkasan cerita atau isi buku yang akan tampil di katalog sebelum dipinjam."
        />
      </label>

      <fieldset>
        <legend>Kategori</legend>
        <div className="chk-grid">
          {kategori.map((k) => (
            <label className="chk" key={k.KategoriID}>
              <input
                type="checkbox"
                name="kategori"
                value={k.KategoriID}
                defaultChecked={terpilih.includes(Number(k.KategoriID))}
              />
              <span>{k.NamaKategori}</span>
            </label>
          ))}
          {kategori.length === 0 ? <span className="muted">Belum ada kategori.</span> : null}
        </div>
      </fieldset>

      <div className="form-actions">
        <button className="btn" type="submit" disabled={pending}>
          <Icon name="check" /> {pending ? 'Menyimpan…' : 'Simpan buku'}
        </button>
        {buku ? (
          <Link className="btn ghost" href={nextUrl}>
            Batal
          </Link>
        ) : null}
      </div>
    </form>
  );
}
