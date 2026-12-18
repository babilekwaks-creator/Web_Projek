import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import Flash from "@/components/Flash";
import Icon from "@/components/Icon";
import StatusBadge from "@/components/StatusBadge";
import { konfirmasiKembaliAction, konfirmasiPinjamAction, tolakKembaliAction, tolakPinjamAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { fmtTanggal } from "@/lib/format";
import { semuaPeminjaman } from "@/lib/queries";

export const metadata = { title: "Transaksi" };

export default async function TransaksiPage({ searchParams }) {
  await requireUser(["administrator", "petugas"]);
  const sp = await searchParams;
  const riwayat = await semuaPeminjaman(200);

  return (
    <>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            <Icon name="loan" /> Transaksi
          </span>
          <h1>Transaksi peminjaman</h1>
          <p className="lead">Konfirmasi permintaan peminjaman dan pengembalian buku.</p>
        </div>
        <div className="page-actions">
          <Link className="btn ghost" href="/laporan">
            <Icon name="report" /> Lihat laporan
          </Link>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Peminjam</th>
              <th>Buku</th>
              <th>Tgl pinjam</th>
              <th>Jatuh tempo</th>
              <th>Dikembalikan</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {riwayat.map((t, i) => (
              <tr key={t.PeminjamanID}>
                <td>{i + 1}</td>
                <td>{t.NamaLengkap}</td>
                <td><b>{t.Judul}</b></td>
                <td>{fmtTanggal(t.TanggalPeminjaman)}</td>
                <td>{fmtTanggal(t.TanggalPengembalian)}</td>
                <td>{fmtTanggal(t.TanggalDikembalikan)}</td>
                <td><StatusBadge row={t} /></td>
                <td>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {t.StatusPeminjaman === "Menunggu Konfirmasi" ? (
                      <>
                        <ActionForm action={konfirmasiPinjamAction} confirmMessage="Konfirmasi peminjaman ini?">
                          <input type="hidden" name="id" value={t.PeminjamanID} />
                          <button className="btn small" type="submit"><Icon name="check" /> Konfirmasi</button>
                        </ActionForm>
                        <ActionForm action={tolakPinjamAction} confirmMessage="Tolak permintaan peminjaman ini?">
                          <input type="hidden" name="id" value={t.PeminjamanID} />
                          <button className="btn small ghost" type="submit"><Icon name="close" /> Tolak</button>
                        </ActionForm>
                      </>
                    ) : t.StatusPeminjaman === "Menunggu Pengembalian" ? (
                      <>
                        <ActionForm action={konfirmasiKembaliAction} confirmMessage="Konfirmasi buku sudah dikembalikan?">
                          <input type="hidden" name="id" value={t.PeminjamanID} />
                          <button className="btn small" type="submit"><Icon name="check" /> Konfirmasi</button>
                        </ActionForm>
                        <ActionForm action={tolakKembaliAction} confirmMessage="Tolak pengembalian ini (status kembali Dipinjam)?">
                          <input type="hidden" name="id" value={t.PeminjamanID} />
                          <button className="btn small ghost" type="submit"><Icon name="close" /> Tolak</button>
                        </ActionForm>
                      </>
                    ) : (
                      <span className="muted">-</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {riwayat.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className="empty">
                    <Icon name="inbox" />
                    <p>Belum ada transaksi peminjaman.</p>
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
