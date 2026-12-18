'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';

export default function Flash({ ok, err }) {
  const pesan = err || ok;
  const tipe = err ? 'error' : 'success';
  const [tampil, setTampil] = useState(Boolean(pesan));

  useEffect(() => {
    if (!pesan) return undefined;

    // Bersihkan parameter ?ok / ?err supaya pesan tidak muncul lagi saat halaman dimuat ulang.
    const url = new URL(window.location.href);
    if (url.searchParams.has('ok') || url.searchParams.has('err')) {
      url.searchParams.delete('ok');
      url.searchParams.delete('err');
      const bersih = url.pathname + (url.searchParams.toString() ? `?${url.searchParams}` : '') + url.hash;
      window.history.replaceState(null, '', bersih);
    }

    const timer = setTimeout(() => setTampil(false), 8000);
    return () => clearTimeout(timer);
  }, [pesan]);

  if (!pesan || !tampil) return null;

  return (
    <div className="flash-wrap" aria-live="polite">
      <div className={`flash ${tipe}`} role="status">
        <Icon name={err ? 'alert' : 'check'} />
        <span>{pesan}</span>
        <button
          className="flash-close"
          type="button"
          aria-label="Tutup pesan"
          onClick={() => setTampil(false)}
        >
          <Icon name="close" />
        </button>
      </div>
    </div>
  );
}
