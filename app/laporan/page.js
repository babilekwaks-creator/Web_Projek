import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import PrintButton from '@/components/PrintButton';
import StatusBadge from '@/components/StatusBadge';
import { requireUser } from '@/lib/auth';
import { DENDA_PER_HARI, fmtRupiah, fmtTanggal, hitungDenda, todayISO } from '@/lib/format';
import { laporanPeminjaman } from '@/lib/queries';

export const metadata = { title: 'Laporan' };

const STATUS_VALID = ['Dipinjam', 'Dikembalikan'];

function validTanggal(value) {
  if (typeof value !== 'string') return '';
  const m = /^\d{4}-\d{2}-\d{2}$/.exec(value);
  if (!m) return '';
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? '' : value;
}

export default async function LaporanPage({ searchParams }) {
  await requireUser(['administrator', 'petugas']);
  const sp = await searchParams;

  const hariIni = todayISO();
  let dari = validTanggal(sp.dari) || `${hariIni.slice(0, 8)}01`;
  let sampai = validTanggal(sp.sampai) || hariIni;
  if (dari > sampai) [dari, sampai] = [sampai, dari];
  const status = STATUS_VALID.includes(String(sp.status ?? '')) ? String(sp.status) : '';

  const data = await laporanPeminjaman(dari, sampai, status);
  const total = data.length;
  const aktif = data.filter((d) => (d.StatusPeminjaman ?? '') === 'Dipinjam').length;
  const terlambat = data.filter((d) => {
    const st = d.StatusPeminjaman ?? '';
    if (st === 'Dipinjam') return hitungDenda(d.TanggalPengembalian) > 0;
    if (st === 'Dikembalikan') return hitungDenda(d.TanggalPengembalian, d.TanggalDikembalikan) > 0;
    return false;
  }).length;
  const kembali = total - aktif;
  const totalDenda = data.reduce((sum, d) => {
    const st = d.StatusPeminjaman ?? '';
    if (st === 'Dipinjam') return sum + hitungDenda(d.TanggalPengembalian);
    if (st === 'Dikembalikan') return sum + hitungDenda(d.TanggalPengembalian, d.TanggalDikembalikan);
    return sum;
  }, 0);

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head no-print">
        <div>
          <span className="eyebrow">
            <Icon name="report" /> Rekapitulasi
          </span>
          <h1>Laporan peminjaman</h1>
          <p className="lead">
            Saring berdasarkan periode dan status, lalu cetak laporan bila diperlukan.
          </p>
        </div>
      </div>

      <div className="print-head">
        <h1>Laporan Peminjaman</h1>
        <p>
          Perpustakaan Digital — Periode {fmtTanggal(dari)} - {fmtTanggal(sampai)}
        </p>
      </div>

      <form className="filter card no-print" method="get">
        <label>
          Dari
          <input type="date" name="dari" defaultValue={dari} />
        </label>
        <label>
          Sampai
          <input type="date" name="sampai" defaultValue={sampai} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={status}>
            <option value="">Semua status</option>
            {STATUS_VALID.map((s) => (
              <option value={s} key={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <div className="filter-actions">
          <button className="btn">
            <Icon name="search" /> Tampilkan
          </button>
          <PrintButton />
        </div>
      </form>

      <div className="stats mini no-print">
        <div className="stat">
          <div className="stat-icon">
            <Icon name="report" />
          </div>
          <b>{total}</b>
          <small>Total peminjaman</small>
        </div>
        <div className="stat warn">
          <div className="stat-icon">
            <Icon name="loan" />
          </div>
          <b>{aktif}</b>
          <small>Belum dikembalikan</small>
        </div>
        <div className="stat">
          <div className="stat-icon">
            <Icon name="check" />
          </div>
          <b>{kembali}</b>
          <small>Sudah dikembalikan</small>
        </div>
        <div className={`stat${terlambat > 0 ? ' bad' : ''}`}>
          <div className="stat-icon">
            <Icon name="clock" />
          </div>
          <b>{terlambat}</b>
          <small>Terlambat</small>
        </div>
        <div className={`stat${totalDenda > 0 ? ' bad' : ''}`}>
          <div className="stat-icon">
            <Icon name="alert" />
          </div>
          <b>{fmtRupiah(totalDenda)}</b>
          <small>Total denda</small>
        </div>
      </div>

      <p className="muted no-print">
        Periode <b>{fmtTanggal(dari)}</b> sampai <b>{fmtTanggal(sampai)}</b> menghasilkan{' '}
        <b>{total}</b> peminjaman
        {status !== '' ? (
          <>
            {' '}
            berstatus <b>{status}</b>
          </>
        ) : null}
        . Denda keterlambatan: <b>{fmtRupiah(DENDA_PER_HARI)}</b> per hari.
      </p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Peminjam</th>
              <th>Buku</th>
              <th>Tanggal pinjam</th>
              <th>Jatuh tempo</th>
              <th>Dikembalikan</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={d.PeminjamanID}>
                <td>{i + 1}</td>
                <td>{d.NamaLengkap}</td>
                <td>
                  <b>{d.Judul}</b>
                </td>
                <td>{fmtTanggal(d.TanggalPeminjaman)}</td>
                <td>{fmtTanggal(d.TanggalPengembalian)}</td>
                <td>{fmtTanggal(d.TanggalDikembalikan)}</td>
                <td>
                  <StatusBadge row={d} />
                </td>
              </tr>
            ))}
            {data.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="empty">
                    <Icon name="inbox" />
                    <p>
                      Tidak ada data pada periode ini. Ubah rentang tanggal lalu tampilkan lagi.
                    </p>
                  </div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
