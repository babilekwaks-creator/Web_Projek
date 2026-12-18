'use server';

import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { ensureBookSchema, ensureUserProfileSchema, q, run, pool } from './db';
import { clearSession, getCurrentUser, setSession } from './auth';
import { ipDariAudit, ipDariRequest } from './request';
import {
  buatUser,
  cariUser,
  catatPercobaanLogin,
  findBuku,
  hapusPortofolio,
  hapusUser,
  kembalikanBuku,
  konfirmasiPengembalian,
  konfirmasiPinjam,
  pinjamBuku,
  resetPasswordUser,
  setBlokirUser,
  setStokBuku,
  statusKunciLogin,
  tambahPortofolio,
  tolakPengembalian,
  tolakPinjam,
  tulisAudit,
  ubahPasswordUser,
  updateProfilUser,
} from './queries';

const STAFF = ['administrator', 'petugas'];
const BATAS_GAGAL_LOGIN = 5;
const JENDELA_LOGIN_MENIT = 15;
const KUNCI_LOGIN_MENIT = 15;

function str(formData, key) {
  return String(formData.get(key) ?? '').trim();
}

function nextPath(formData, fallback = '/dashboard') {
  const value = String(formData.get('next') ?? '');
  return value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}

function denganPesan(pathname, key, message) {
  const url = new URL(pathname, 'http://perpustakaan.local');
  url.searchParams.set(key, message);
  return url.pathname + url.search;
}

async function hapusFileCover(cover) {
  if (!cover || !/^assets\/covers\/[A-Za-z0-9_.-]+$/.test(cover)) return;
  await unlink(path.join(process.cwd(), 'public', cover)).catch(() => {});
}

async function hapusFileDigital(file) {
  if (!file || !/^assets\/ebooks\/[A-Za-z0-9_.-]+$/.test(file)) return;
  await unlink(path.join(process.cwd(), 'public', file)).catch(() => {});
}

// Cek magic bytes agar file yang disamarkan sebagai gambar tidak diterima.
function ekstensiGambarDariBuffer(buffer) {
  const b = Buffer.from(buffer);
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  const tandaPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (b.length >= 8 && b.subarray(0, 8).equals(tandaPng)) return 'png';
  if (
    b.length >= 12 &&
    b.toString('ascii', 0, 4) === 'RIFF' &&
    b.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return '';
}

function adalahPdf(buffer) {
  const b = Buffer.from(buffer);
  return b.length >= 5 && b.toString('ascii', 0, 5) === '%PDF-';
}

function kunciRateLimit(ip, username) {
  // Kunci username digabung IP agar penyerang tidak bisa mengunci akun orang lain secara global.
  return [
    `ip:${ip}`,
    `userip:${String(username ?? '').toLowerCase().slice(0, 70)}:${ip}`,
  ];
}

async function cekKunciLogin(keys) {
  try {
    const rows = await statusKunciLogin(keys, JENDELA_LOGIN_MENIT);
    for (const row of rows) {
      const gagal = Number(row.Gagal ?? 0);
      const detik = Math.max(0, Number(row.DetikSejak ?? 0));
      if (gagal >= BATAS_GAGAL_LOGIN && detik < KUNCI_LOGIN_MENIT * 60) {
        const sisa = Math.max(1, Math.ceil((KUNCI_LOGIN_MENIT * 60 - detik) / 60));
        return `Terlalu banyak percobaan login gagal. Coba lagi dalam ${sisa} menit.`;
      }
    }
  } catch {
    // Jika tabel belum tersedia, login tetap bisa berjalan sampai skema dibuat.
  }
  return '';
}

async function catatAudit(pengguna, aksi, detail) {
  if (!pengguna) return;
  try {
    await tulisAudit({
      userId: pengguna.UserID,
      username: pengguna.Username,
      aksi,
      detail,
      ip: await ipDariAudit(),
    });
  } catch {
    // Audit gagal tidak boleh menggagalkan aksi utama.
  }
}

/* ------------------------------- Auth -------------------------------- */

export async function loginAction(prevState, formData) {
  const username = str(formData, 'username');
  const password = String(formData.get('password') ?? '');

  if (!username || !password) {
    return { error: 'Username dan kata sandi wajib diisi.' };
  }

  const ip = await ipDariRequest();
  const keys = kunciRateLimit(ip, username);
  const kunci = await cekKunciLogin(keys);
  if (kunci) return { error: kunci };

  const user = await cariUser(username);
  let cocok = false;
  if (user) {
    try {
      cocok = await bcrypt.compare(password, String(user.Password));
    } catch {
      cocok = false;
    }
  }
  if (!cocok) {
    await catatPercobaanLogin(keys, username, false).catch(() => {});
    return { error: 'Username atau kata sandi salah. Silakan coba lagi.' };
  }
  if (Number(user.IsBlocked) === 1) {
    await catatPercobaanLogin(keys, username, false).catch(() => {});
    return { error: 'Akun Anda diblokir. Hubungi administrator.' };
  }

  await catatPercobaanLogin(keys, username, true).catch(() => {});
  await setSession(user.UserID, String(user.Password ?? ''));
  await catatAudit(
    { UserID: user.UserID, Username: user.Username },
    'LOGIN',
    `Berhasil masuk (role: ${user.Role})`
  );
  redirect(
    denganPesan('/dashboard', 'ok', `Selamat datang kembali, ${user.NamaLengkap ?? 'pengguna'}.`)
  );
}

export async function logoutAction() {
  const pengguna = await getCurrentUser();
  await catatAudit(pengguna, 'LOGOUT', 'Sesi diakhiri.');
  await clearSession();
  redirect(denganPesan('/login', 'ok', 'Anda telah keluar dari akun.'));
}

export async function registerAction(prevState, formData) {
  const pengguna = await getCurrentUser();
  const admin = pengguna?.Role === 'administrator';
  if (pengguna && !admin) {
    redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  }

  const data = {
    nama: str(formData, 'nama'),
    username: str(formData, 'username'),
    email: str(formData, 'email'),
    telepon: str(formData, 'telepon'),
    password: String(formData.get('password') ?? ''),
    alamat: str(formData, 'alamat'),
  };
  const role = admin ? (str(formData, 'role') || 'peminjam') : 'peminjam';

  try {
    await ensureUserProfileSchema();
  } catch {
    // lanjut; query akan memberi error yang jelas bila skema bermasalah
  }

  const error = await buatUser(data, role);
  if (error) return { error };

  if (admin) {
    await catatAudit(pengguna, 'USER_TAMBAH', `Username ${data.username} dibuat dengan role ${role}.`);
    redirect(denganPesan('/register', 'ok', 'Pengguna baru berhasil ditambahkan.'));
  }

  redirect(denganPesan('/login', 'ok', 'Pendaftaran berhasil. Silakan masuk.'));
}

/* ------------------------------- Buku -------------------------------- */

export async function saveBukuAction(prevState, formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || !STAFF.includes(pengguna.Role)) {
    return { error: 'Akses ditolak. Anda tidak berhak menambah atau mengubah buku.' };
  }

  let id = Number(formData.get('id') ?? 0) || null;
  const judul = str(formData, 'judul');
  const penulis = str(formData, 'penulis');
  const penerbit = str(formData, 'penerbit');
  const tahun = Number(formData.get('tahun') ?? 0);
  let stok = Math.floor(Number(formData.get('stok') ?? 1));
  if (!Number.isFinite(stok) || stok < 0) stok = 0;
  if (stok > 100) {
    return { error: 'Stok maksimal 100.' };
  }
  const coverUrl = str(formData, 'cover_url');
  const sinopsis = String(formData.get('sinopsis') ?? '').trim();
  const coverLama = str(formData, 'cover_lama');
  const hapusCover = formData.get('hapus_cover') !== null;
  const fileDigitalLama = str(formData, 'file_digital_lama');
  const hapusFileDigital = formData.get('hapus_file_digital') !== null;
  const fileDigitalUrl = str(formData, 'file_digital_url');
  const tujuan = nextPath(formData, '/buku');

  if (!judul || !penulis || !penerbit) {
    return { error: 'Judul, penulis, dan penerbit wajib diisi.' };
  }
  const tahunMaks = new Date().getFullYear() + 1;
  if (!Number.isInteger(tahun) || tahun < 1000 || tahun > tahunMaks) {
    return { error: 'Tahun terbit tidak valid.' };
  }
  if (sinopsis.length > 3000) {
    return { error: 'Sinopsis terlalu panjang (maks. 3000 karakter).' };
  }
  if (coverUrl.length > 500) {
    return { error: 'URL cover terlalu panjang (maks. 500 karakter).' };
  }
  if (coverUrl !== '' && !/^https?:\/\//i.test(coverUrl)) {
    return { error: 'URL cover harus diawali http:// atau https://' };
  }
  if (fileDigitalUrl.length > 500) {
    return { error: 'URL file digital terlalu panjang (maks. 500 karakter).' };
  }
  if (fileDigitalUrl !== '' && !/^https?:\/\//i.test(fileDigitalUrl)) {
    return { error: 'URL file digital harus diawali http:// atau https://' };
  }

  // Cover akhir: upload baru > URL baru > cover lama > kosong.
  let coverFinal = hapusCover ? '' : coverUrl;
  if (coverFinal === '' && !hapusCover && coverLama !== '') {
    coverFinal = coverLama;
  }

  let uploadBaru = null;
  const file = formData.get('cover_file');
  if (file && typeof file === 'object' && Number(file.size) > 0) {
    if (Number(file.size) > 2 * 1024 * 1024) {
      return { error: 'Ukuran cover maksimal 2 MB.' };
    }
    const type = String(file.type ?? '').toLowerCase();
    const extByType = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const ext = extByType[type] ?? '';
    if (!ext) {
      return { error: 'Format cover harus JPG, PNG, atau WebP.' };
    }
    const isi = Buffer.from(await file.arrayBuffer());
    const magicExt = ekstensiGambarDariBuffer(isi);
    if (!magicExt || magicExt !== ext) {
      return { error: 'Isi file tidak sesuai format JPG, PNG, atau WebP.' };
    }
    const dir = path.join(process.cwd(), 'public', 'assets', 'covers');
    const namaAman = `cover_${Date.now()}_${randomBytes(4).toString('hex')}.${ext}`;
    try {
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, namaAman), isi);
    } catch {
      return { error: 'Gagal menyimpan file cover.' };
    }
    uploadBaru = `assets/covers/${namaAman}`;
    coverFinal = uploadBaru;
  }

  // File digital (PDF) akhir: upload baru > URL baru > file lama > kosong.
  let fileDigitalFinal = hapusFileDigital ? '' : fileDigitalUrl;
  if (fileDigitalFinal === '' && !hapusFileDigital && fileDigitalLama !== '') {
    fileDigitalFinal = fileDigitalLama;
  }

  let uploadDigitalBaru = null;
  const fileDigital = formData.get('file_digital');
  if (fileDigital && typeof fileDigital === 'object' && Number(fileDigital.size) > 0) {
    if (Number(fileDigital.size) > 20 * 1024 * 1024) {
      return { error: 'Ukuran file buku digital (PDF) maksimal 20 MB.' };
    }
    const type = String(fileDigital.type ?? '').toLowerCase();
    const nama = String(fileDigital.name ?? '').toLowerCase();
    const isPdfType = type === 'application/pdf' || nama.endsWith('.pdf');
    if (!isPdfType) {
      return { error: 'Format file buku digital harus PDF.' };
    }
    const isi = Buffer.from(await fileDigital.arrayBuffer());
    if (!adalahPdf(isi)) {
      return { error: 'Isi file tidak valid. Pastikan file benar-benar PDF.' };
    }
    const dir = path.join(process.cwd(), 'public', 'assets', 'ebooks');
    const namaAman = `ebook_${Date.now()}_${randomBytes(4).toString('hex')}.pdf`;
    try {
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, namaAman), isi);
    } catch {
      if (uploadBaru) await hapusFileCover(uploadBaru);
      return { error: 'Gagal menyimpan file buku digital.' };
    }
    uploadDigitalBaru = `assets/ebooks/${namaAman}`;
    fileDigitalFinal = uploadDigitalBaru;
  }

  if (id && !(await findBuku(id))) {
    if (uploadBaru) await hapusFileCover(uploadBaru);
    if (uploadDigitalBaru) await hapusFileDigital(uploadDigitalBaru);
    return { error: 'Buku yang ingin diubah tidak ditemukan.' };
  }

  await ensureBookSchema();

  // Cegah duplikasi buku (judul + penulis + penerbit sama), kecuali saat edit buku yang sama.
  const duplikat = await q(
    'SELECT BukuID FROM buku WHERE LOWER(Judul)=LOWER(?) AND LOWER(Penulis)=LOWER(?) AND LOWER(Penerbit)=LOWER(?)' + (id ? ' AND BukuID<>?' : '') + ' LIMIT 1',
    id ? [judul, penulis, penerbit, id] : [judul, penulis, penerbit]
  );
  if (duplikat.length > 0) {
    if (uploadBaru) await hapusFileCover(uploadBaru);
    if (uploadDigitalBaru) await hapusFileDigital(uploadDigitalBaru);
    return { error: 'Buku dengan judul, penulis, dan penerbit yang sama sudah ada. Gunakan data buku yang sudah ada atau ubah stoknya.' };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (id) {
      await conn.execute(
        'UPDATE buku SET Judul=?,Penulis=?,Penerbit=?,TahunTerbit=?,CoverURL=?,Sinopsis=?,Stok=?,FileDigital=? WHERE BukuID=?',
        [judul, penulis, penerbit, tahun, coverFinal !== '' ? coverFinal : null, sinopsis !== '' ? sinopsis : null, stok, fileDigitalFinal !== '' ? fileDigitalFinal : null, id]
      );
    } else {
      const [hasil] = await conn.execute(
        'INSERT INTO buku (Judul,Penulis,Penerbit,TahunTerbit,CoverURL,Sinopsis,Stok,FileDigital) VALUES (?,?,?,?,?,?,?,?)',
        [judul, penulis, penerbit, tahun, coverFinal !== '' ? coverFinal : null, sinopsis !== '' ? sinopsis : null, stok, fileDigitalFinal !== '' ? fileDigitalFinal : null]
      );
      id = Number(hasil.insertId);
    }

    await conn.execute('DELETE FROM kategoribuku_relasi WHERE BukuID=?', [id]);
    for (const kategoriId of formData.getAll('kategori')) {
      const kid = Number(kategoriId);
      if (kid > 0) {
        await conn.execute('INSERT INTO kategoribuku_relasi (BukuID,KategoriID) VALUES (?,?)', [
          id,
          kid,
        ]);
      }
    }
    await conn.commit();
  } catch {
    await conn.rollback();
    if (uploadBaru) await hapusFileCover(uploadBaru);
    if (uploadDigitalBaru) await hapusFileDigital(uploadDigitalBaru);
    return { error: 'Buku gagal disimpan. Silakan coba lagi.' };
  } finally {
    conn.release();
  }

  if (coverLama !== '' && coverLama !== coverFinal) {
    await hapusFileCover(coverLama);
  }
  if (fileDigitalLama !== '' && fileDigitalLama !== fileDigitalFinal) {
    await hapusFileDigital(fileDigitalLama);
  }

  await catatAudit(pengguna, 'BUKU_SIMPAN', `${id ? 'Ubah' : 'Tambah'} buku #${id}: ${judul}${fileDigitalFinal ? ' (ada file digital)' : ''}`);
  redirect(
    denganPesan(tujuan, 'ok', (id && !uploadBaru && !uploadDigitalBaru) ? 'Perubahan buku berhasil disimpan.' : 'Data buku berhasil disimpan.')
  );
}

export async function deleteBukuAction(formData) {
  const pengguna = await getCurrentUser();
  const tujuan = nextPath(formData, '/buku');
  if (!pengguna || !STAFF.includes(pengguna.Role)) {
    redirect(denganPesan(tujuan, 'err', 'Akses ditolak.'));
  }

  const id = Number(formData.get('hapus') ?? 0);
  const buku = await findBuku(id);
  if (!buku) {
    redirect(denganPesan(tujuan, 'err', 'Buku gagal dihapus.'));
  }
  await run('DELETE FROM buku WHERE BukuID=?', [id]);
  await hapusFileCover(buku.CoverURL);
  await hapusFileDigital(buku.FileDigital);
  await catatAudit(pengguna, 'BUKU_HAPUS', `Buku #${id} (${buku.Judul}) dihapus.`);

  redirect(denganPesan(tujuan, 'ok', 'Buku berhasil dihapus.'));
}

export async function setStokAction(formData) {
  const pengguna = await getCurrentUser();
  const tujuan = nextPath(formData, '/buku');
  if (!pengguna || !STAFF.includes(pengguna.Role)) {
    redirect(denganPesan(tujuan, 'err', 'Akses ditolak.'));
  }
  const id = Number(formData.get('set_stok') ?? 0);
  const stok = Math.floor(Number(formData.get('stok_baru') ?? 0));
  if (!Number.isFinite(stok) || stok < 0 || stok > 100) {
    redirect(denganPesan(tujuan, 'err', 'Stok harus antara 0 sampai 100.'));
  }
  const error = await setStokBuku(id, stok);
  if (!error) {
    await catatAudit(pengguna, 'BUKU_STOK', `Buku #${id}: stok menjadi ${stok}.`);
  }

  redirect(denganPesan(tujuan, error ? 'err' : 'ok', error || 'Stok berhasil diubah.'));
}

/* ---------------------------- Peminjaman ----------------------------- */

export async function pinjamAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna) {
    redirect(denganPesan('/login', 'err', 'Silakan masuk terlebih dahulu.'));
  }
  if (pengguna.Role !== 'peminjam') {
    redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  }
  if (Number(pengguna.IsBlocked) === 1) {
    redirect(denganPesan('/pinjam', 'err', 'Akun Anda diblokir.'));
  }
  const bukuId = Number(formData.get('pinjam') ?? 0);
  const error = await pinjamBuku(pengguna.UserID, bukuId);

  redirect(
    denganPesan(
      '/pinjam',
      error ? 'err' : 'ok',
      error || 'Permintaan peminjaman dikirim. Menunggu konfirmasi admin/petugas.'
    )
  );
}

export async function kembaliAction(formData) {
  const pengguna = await getCurrentUser();
  const tujuan = nextPath(formData, '/pinjam');
  if (!pengguna) {
    redirect(denganPesan('/login', 'err', 'Silakan masuk terlebih dahulu.'));
  }
  const id = Number(formData.get('kembali') ?? 0);
  const error = await kembalikanBuku(id, pengguna.UserID);

  redirect(
    denganPesan(
      tujuan,
      error ? 'err' : 'ok',
      error || 'Permintaan pengembalian dikirim. Menunggu konfirmasi admin/petugas.'
    )
  );
}

export async function konfirmasiPinjamAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || !STAFF.includes(pengguna.Role)) redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  const id = Number(formData.get('id') ?? 0);
  const error = await konfirmasiPinjam(id);
  if (!error) await catatAudit(pengguna, 'PINJAM_KONFIRMASI', `Peminjaman #${id} dikonfirmasi.`);
  redirect(denganPesan('/transaksi', error ? 'err' : 'ok', error || 'Peminjaman dikonfirmasi.'));
}

export async function tolakPinjamAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || !STAFF.includes(pengguna.Role)) redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  const id = Number(formData.get('id') ?? 0);
  const error = await tolakPinjam(id);
  if (!error) await catatAudit(pengguna, 'PINJAM_TOLAK', `Peminjaman #${id} ditolak.`);
  redirect(denganPesan('/transaksi', error ? 'err' : 'ok', error || 'Peminjaman ditolak.'));
}

export async function konfirmasiKembaliAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || !STAFF.includes(pengguna.Role)) redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  const id = Number(formData.get('id') ?? 0);
  const error = await konfirmasiPengembalian(id);
  if (!error) await catatAudit(pengguna, 'KEMBALI_KONFIRMASI', `Pengembalian #${id} dikonfirmasi.`);
  redirect(denganPesan('/transaksi', error ? 'err' : 'ok', error || 'Pengembalian dikonfirmasi.'));
}

export async function tolakKembaliAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || !STAFF.includes(pengguna.Role)) redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  const id = Number(formData.get('id') ?? 0);
  const error = await tolakPengembalian(id);
  if (!error) await catatAudit(pengguna, 'KEMBALI_TOLAK', `Pengembalian #${id} ditolak.`);
  redirect(denganPesan('/transaksi', error ? 'err' : 'ok', error || 'Pengembalian ditolak (status kembali Dipinjam).'));
}

/* ----------------------------- Portofolio ---------------------------- */

export async function tambahPortofolioAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna) {
    redirect(denganPesan('/login', 'err', 'Silakan masuk terlebih dahulu.'));
  }
  const bukuId = Number(formData.get('tambah_porto') ?? 0);
  const error = await tambahPortofolio(pengguna.UserID, bukuId);

  redirect(
    denganPesan('/pinjam', error ? 'err' : 'ok', error || 'Buku ditambahkan ke portofolio.')
  );
}

export async function hapusPortofolioAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna) {
    redirect(denganPesan('/login', 'err', 'Silakan masuk terlebih dahulu.'));
  }
  const koleksiId = Number(formData.get('hapus') ?? 0);
  const berhasil = await hapusPortofolio(pengguna.UserID, koleksiId);

  redirect(
    denganPesan(
      '/portofolio',
      berhasil ? 'ok' : 'err',
      berhasil ? 'Buku dihapus dari portofolio.' : 'Gagal menghapus item portofolio.'
    )
  );
}

/* ------------------------------- Profil ------------------------------ */

function avatarPathValid(value) {
  return /^assets\/avatars\/[A-Za-z0-9_.-]+$/.test(value);
}

async function hapusFileAvatar(foto) {
  if (!foto || !avatarPathValid(foto)) return;
  await unlink(path.join(process.cwd(), 'public', foto)).catch(() => {});
}

export async function updateProfilAction(prevState, formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna) {
    redirect(denganPesan('/login', 'err', 'Silakan masuk terlebih dahulu.'));
  }

  const nama = str(formData, 'nama');
  const alamat = str(formData, 'alamat');
  const fotoLama = str(formData, 'foto_lama');
  const hapusFoto = formData.get('hapus_foto') !== null;
  const fotoUrl = str(formData, 'foto_url');

  if (nama === '') return { error: 'Nama lengkap wajib diisi.' };
  if (nama.length > 100) return { error: 'Nama lengkap terlalu panjang (maks. 100 karakter).' };
  if (alamat.length > 500) return { error: 'Alamat terlalu panjang (maks. 500 karakter).' };
  if (fotoUrl.length > 500) return { error: 'URL foto terlalu panjang (maks. 500 karakter).' };
  if (fotoUrl !== '' && !/^https?:\/\//i.test(fotoUrl)) {
    return { error: 'URL foto harus diawali http:// atau https://.' };
  }

  let fotoFinal = hapusFoto ? '' : fotoUrl;
  if (fotoFinal === '' && !hapusFoto && avatarPathValid(fotoLama)) {
    fotoFinal = fotoLama;
  }

  let uploadBaru = null;
  const file = formData.get('foto_file');
  if (file && typeof file === 'object' && Number(file.size) > 0) {
    if (Number(file.size) > 2 * 1024 * 1024) {
      return { error: 'Ukuran foto profil maksimal 2 MB.' };
    }
    const type = String(file.type ?? '').toLowerCase();
    const extByType = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const ext = extByType[type] ?? '';
    if (!ext) {
      return { error: 'Format foto harus JPG, PNG, atau WebP.' };
    }
    const isi = Buffer.from(await file.arrayBuffer());
    const magicExt = ekstensiGambarDariBuffer(isi);
    if (!magicExt || magicExt !== ext) {
      return { error: 'Isi file tidak sesuai format JPG, PNG, atau WebP.' };
    }
    const dir = path.join(process.cwd(), 'public', 'assets', 'avatars');
    const namaAman = `avatar_${pengguna.UserID}_${Date.now()}_${randomBytes(4).toString('hex')}.${ext}`;
    try {
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, namaAman), isi);
    } catch {
      return { error: 'Gagal menyimpan foto profil.' };
    }
    uploadBaru = `assets/avatars/${namaAman}`;
    fotoFinal = uploadBaru;
  }

  await ensureUserProfileSchema();
  const result = await updateProfilUser(pengguna.UserID, {
    nama,
    alamat,
    fotoProfil: fotoFinal,
  });

  if (result.error) {
    if (uploadBaru) await hapusFileAvatar(uploadBaru);
    return { error: result.error };
  }

  if (avatarPathValid(fotoLama) && fotoLama !== fotoFinal) {
    await hapusFileAvatar(fotoLama);
  }

  await catatAudit(pengguna, 'PROFIL_UBAH', 'Nama/alamat/foto profil diperbarui.');
  redirect(denganPesan('/settings', 'ok', 'Profil berhasil diperbarui.'));
}


export async function changePasswordAction(prevState, formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna) redirect(denganPesan('/login', 'err', 'Silakan masuk terlebih dahulu.'));
  const lama = String(formData.get('password_lama') ?? '');
  const baru = String(formData.get('password_baru') ?? '');
  const konfirmasi = String(formData.get('password_konfirmasi') ?? '');
  if (!lama || !baru) return { error: 'Kata sandi lama dan baru wajib diisi.' };
  if (baru.length < 6) return { error: 'Kata sandi baru minimal 6 karakter.' };
  if (baru !== konfirmasi) return { error: 'Konfirmasi kata sandi tidak cocok.' };
  const error = await ubahPasswordUser(pengguna.UserID, lama, baru);
  if (error) return { error };

  // Rotasi sesi: sesi lama (di perangkat lain) otomatis tidak valid karena sidik jari password berubah.
  const rows = await q('SELECT Password FROM user WHERE UserID=?', [pengguna.UserID]);
  await setSession(pengguna.UserID, String(rows[0]?.Password ?? ''));
  await catatAudit(pengguna, 'PASSWORD_UBAH', 'Kata sandi sendiri diubah; sesi lain diinvalidasi.');
  redirect(denganPesan('/settings', 'ok', 'Kata sandi berhasil diubah. Sesi perangkat lain telah keluar.'));
}

export async function resetPasswordAction(prevState, formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || pengguna.Role !== 'administrator') {
    redirect(
      denganPesan(
        '/dashboard',
        'err',
        'Akses ditolak. Hanya administrator yang bisa mereset kata sandi.'
      )
    );
  }

  const id = Number(formData.get('user_id') ?? 0);
  const baru = String(formData.get('password_baru') ?? '');
  const konfirmasi = String(formData.get('password_konfirmasi') ?? '');

  if (!id) return { error: 'Pengguna tidak valid.' };
  if (!baru || !konfirmasi) {
    return { error: 'Kata sandi baru dan konfirmasi wajib diisi.' };
  }
  if (baru.length < 6) return { error: 'Kata sandi baru minimal 6 karakter.' };
  if (baru !== konfirmasi) return { error: 'Konfirmasi kata sandi tidak cocok.' };

  const error = await resetPasswordUser(id, baru);
  if (error) return { error };
  await catatAudit(pengguna, 'PASSWORD_RESET', `Kata sandi pengguna #${id} direset oleh administrator.`);

  redirect(
    denganPesan(
      '/register',
      'ok',
      'Kata sandi pengguna berhasil direset. Sampaikan kata sandi baru kepada yang bersangkutan.'
    )
  );
}

export async function blokirUserAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || pengguna.Role !== 'administrator') redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  const id = Number(formData.get('user_id') ?? 0);
  const blokir = String(formData.get('blokir') ?? '') === '1';
  const error = await setBlokirUser(id, blokir, pengguna.UserID);
  if (!error) {
    await catatAudit(pengguna, blokir ? 'USER_BLOKIR' : 'USER_AKTIFKAN', `Pengguna #${id} ${blokir ? 'diblokir' : 'diaktifkan kembali'}.`);
  }
  redirect(denganPesan('/register', error ? 'err' : 'ok', error || (blokir ? 'Pengguna diblokir.' : 'Pengguna diaktifkan kembali.')));
}

export async function hapusUserAction(formData) {
  const pengguna = await getCurrentUser();
  if (!pengguna || pengguna.Role !== 'administrator') redirect(denganPesan('/dashboard', 'err', 'Akses ditolak.'));
  const id = Number(formData.get('user_id') ?? 0);
  const error = await hapusUser(id, pengguna.UserID);
  if (!error) await catatAudit(pengguna, 'USER_HAPUS', `Pengguna #${id} dihapus.`);
  redirect(denganPesan('/register', error ? 'err' : 'ok', error || 'Pengguna berhasil dihapus.'));
}

