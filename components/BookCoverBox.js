import { warnaCover } from '@/lib/format';

function safeCoverUrl(value) {
  const raw = String(value ?? '').trim();
  if (raw === '') return '';
  const url = /^(https?:\/\/|\/)/i.test(raw) ? raw : `/${raw}`;
  // Hindari karakter yang bisa memutus konteks CSS url("...").
  if (/[\s"'()\\<>]/.test(url)) return encodeURI(url);
  return url;
}

export default function BookCoverBox({ bukuId, judul, penulis, label, coverUrl }) {
  const url = safeCoverUrl(coverUrl);
  const style = { '--cover': warnaCover(bukuId) };
  if (url !== '') style.backgroundImage = `url("${url.replace(/"/g, '%22')}")`;

  return (
    <div className={`book-cover${url !== '' ? ' has-img' : ''}`} style={style}>
      {url !== '' ? <div className="book-cover-overlay" /> : null}
      <span className="book-cover-kat">{label}</span>
      <h3>{judul}</h3>
      <span className="book-cover-author">{penulis}</span>
    </div>
  );
}
