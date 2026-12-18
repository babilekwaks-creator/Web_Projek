'use client';

import { useState } from 'react';
import Icon from './Icon';

export default function BookSynopsis({ text }) {
  const isi = String(text ?? '').trim();
  const [buka, setBuka] = useState(false);

  if (isi === '') {
    return <p className="book-sinopsis kosong muted">Sinopsis belum tersedia.</p>;
  }

  const panjang = isi.length > 180;

  return (
    <div className="book-sinopsis">
      <span className="sinopsis-label">Sinopsis</span>
      <p className={panjang && !buka ? 'clamp' : ''}>{isi}</p>
      {panjang ? (
        <button
          type="button"
          className="sinopsis-toggle"
          onClick={() => setBuka((v) => !v)}
          aria-expanded={buka}
        >
          {buka ? 'Tutup sinopsis' : 'Baca selengkapnya'}
          <Icon name={buka ? 'chevron-up' : 'chevron-down'} />
        </button>
      ) : null}
    </div>
  );
}
