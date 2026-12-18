export function roleLabel(role) {
  return (
    {
      administrator: 'Administrator',
      petugas: 'Petugas',
      peminjam: 'Peminjam',
    }[role] ?? (role ? role.charAt(0).toUpperCase() + role.slice(1) : '')
  );
}

export function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function fmtTanggal(value) {
  if (value === null || value === undefined) return '-';
  const s = String(value).slice(0, 10);
  if (s === '' || s === '0000-00-00') return '-';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '-';
}

export function fmtWaktu(value) {
  const s = String(value ?? '');
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(s);
  if (!m) return s || '-';
  return `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}${m[6] ? `:${m[6]}` : ''}`;
}

export function sisaHari(tanggal) {
  if (!tanggal) return 0;
  const target = Date.parse(`${String(tanggal).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(target)) return 0;
  const today = Date.parse(`${todayISO()}T00:00:00Z`);
  return Math.floor((target - today) / 86400000);
}

export const DENDA_PER_HARI = 50000;

export function hariTerlambat(tanggalPengembalian, tanggalDikembalikan = null) {
  if (!tanggalPengembalian) return 0;
  const tempo = Date.parse(`${String(tanggalPengembalian).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(tempo)) return 0;
  const acuanStr = tanggalDikembalikan ? String(tanggalDikembalikan).slice(0, 10) : todayISO();
  const acuan = Date.parse(`${acuanStr}T00:00:00Z`);
  if (Number.isNaN(acuan)) return 0;
  const selisih = Math.floor((acuan - tempo) / 86400000);
  return selisih > 0 ? selisih : 0;
}

export function hitungDenda(tanggalPengembalian, tanggalDikembalikan = null) {
  return hariTerlambat(tanggalPengembalian, tanggalDikembalikan) * DENDA_PER_HARI;
}

export function fmtRupiah(nominal) {
  const n = Math.max(0, Number(nominal) || 0);
  return `Rp ${n.toLocaleString('id-ID')}`;
}

export function teksTempo(tanggal) {
  const sisa = sisaHari(tanggal);
  if (sisa < 0) {
    const hari = Math.abs(sisa);
    const denda = hari * DENDA_PER_HARI;
    return `Terlambat ${hari} hari (denda ${fmtRupiah(denda)})`;
  }
  if (sisa === 0) return 'Jatuh tempo hari ini';
  return `${sisa} hari lagi`;
}

export const paletCover = ['#177a6c', '#9a5b23', '#345b8f', '#6a4a7a', '#5e6b2f', '#8a4436'];

export function warnaCover(bukuId) {
  return paletCover[Number(bukuId) % paletCover.length];
}
