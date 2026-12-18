import Flash from '@/components/Flash';
import Icon from '@/components/Icon';
import { requireUser } from '@/lib/auth';
import { fmtWaktu } from '@/lib/format';
import { auditTerbaru } from '@/lib/queries';

export const metadata = { title: 'Log Audit' };

function badgeAksi(aksi) {
  const a = String(aksi ?? '');
  const kelas = /HAPUS|BLOKIR|TOLAK|RESET/.test(a)
    ? 'bad'
    : /KONFIRMASI|AKTIFKAN|SIMPAN|TAMBAH|UBAH|LOGIN/.test(a)
      ? 'ok'
      : 'info';
  return <span className={`badge ${kelas}`}>{a || '-'}</span>;
}

export default async function AuditPage({ searchParams }) {
  await requireUser(['administrator']);
  const sp = await searchParams;
  const log = await auditTerbaru(100);

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Icon name="shield" /> Keamanan
          </span>
          <h1>Log audit</h1>
          <p className="lead">
            Jejak 100 aktivitas terakhir: login, perubahan buku, transaksi, dan pengelolaan pengguna.
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Pengguna</th>
              <th>Aksi</th>
              <th>Detail</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {log.map((row) => (
              <tr key={row.AuditID}>
                <td>{fmtWaktu(row.Waktu)}</td>
                <td>
                  <b>{row.Username || '-'}</b>
                  {row.UserID ? <span className="muted"> (#{row.UserID})</span> : null}
                </td>
                <td>{badgeAksi(row.Aksi)}</td>
                <td>{row.Detail || '-'}</td>
                <td><span className="muted">{row.IP || '-'}</span></td>
              </tr>
            ))}
            {log.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="empty">
                    <Icon name="inbox" />
                    <p>Belum ada aktivitas yang tercatat.</p>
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
