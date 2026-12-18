import { fmtRupiah, hariTerlambat, hitungDenda, todayISO } from "@/lib/format";
import Icon from "./Icon";

export default function StatusBadge({ row }) {
  const status = row?.StatusPeminjaman ?? "";

  if (status === "Menunggu Konfirmasi") {
    return (
      <span className="badge warn">
        <Icon name="clock" /> Menunggu konfirmasi
      </span>
    );
  }
  if (status === "Menunggu Pengembalian") {
    const hari = hariTerlambat(row.TanggalPengembalian);
    if (hari > 0) {
      const denda = hitungDenda(row.TanggalPengembalian);
      return (
        <span className="badge bad" title={`Denda ${fmtRupiah(denda)}`}>
          <Icon name="clock" /> Menunggu pengembalian · terlambat {hari} hari (denda {fmtRupiah(denda)})
        </span>
      );
    }
    return (
      <span className="badge info">
        <Icon name="clock" /> Menunggu pengembalian
      </span>
    );
  }
  if (status === "Ditolak") {
    return (
      <span className="badge bad">
        <Icon name="alert" /> Ditolak
      </span>
    );
  }

  if (status === "Dipinjam") {
    const hari = hariTerlambat(row.TanggalPengembalian);
    if (hari > 0) {
      const denda = hitungDenda(row.TanggalPengembalian);
      return (
        <span className="badge bad" title={`Denda ${fmtRupiah(denda)}`}>
          <Icon name="clock" /> Terlambat {hari} hari · denda {fmtRupiah(denda)}
        </span>
      );
    }
    return (
      <span className="badge warn">
        <Icon name="clock" /> Dipinjam
      </span>
    );
  }

  if (status === "Dikembalikan") {
    const hari = hariTerlambat(row.TanggalPengembalian, row.TanggalDikembalikan);
    if (hari > 0) {
      const denda = hitungDenda(row.TanggalPengembalian, row.TanggalDikembalikan);
      return (
        <span className="badge warn" title={`Denda ${fmtRupiah(denda)}`}>
          <Icon name="clock" /> Dikembalikan terlambat {hari} hari · denda {fmtRupiah(denda)}
        </span>
      );
    }
    return (
      <span className="badge ok">
        <Icon name="check" /> Dikembalikan
      </span>
    );
  }

  return <span className="badge muted">{status || "-"}</span>;
}
