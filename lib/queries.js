import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { ensureSecuritySchema, pool, q, run } from "./db";

/* ------------------------------- Buku ------------------------------- */

export async function allBuku(cari = "", kategoriId = 0) {
  let sql = `SELECT b.*, GROUP_CONCAT(DISTINCT k.NamaKategori ORDER BY k.NamaKategori SEPARATOR ', ') AS Kategori
             FROM buku b
             LEFT JOIN kategoribuku_relasi r ON r.BukuID=b.BukuID
             LEFT JOIN kategoribuku k ON k.KategoriID=r.KategoriID`;
  const params = [];
  const where = [];
  if (cari !== "") {
    where.push("(b.Judul LIKE ? OR b.Penulis LIKE ? OR b.Penerbit LIKE ?)");
    const like = `%${cari}%`;
    params.push(like, like, like);
  }
  const kid = Number(kategoriId);
  if (kid > 0) {
    where.push("EXISTS (SELECT 1 FROM kategoribuku_relasi r2 WHERE r2.BukuID=b.BukuID AND r2.KategoriID=?)");
    params.push(kid);
  }
  if (where.length > 0) sql += " WHERE " + where.join(" AND ");
  return q(sql + " GROUP BY b.BukuID ORDER BY b.Judul", params);
}

export async function findBuku(id) {
  const rows = await q("SELECT * FROM buku WHERE BukuID=?", [id]);
  return rows[0] ?? null;
}

export async function allKategori() {
  return q("SELECT * FROM kategoribuku ORDER BY NamaKategori");
}

export async function kategoriIds(bukuId) {
  const rows = await q("SELECT KategoriID FROM kategoribuku_relasi WHERE BukuID=?", [bukuId]);
  return rows.map((r) => Number(r.KategoriID));
}

export async function setStokBuku(id, stok) {
  if (stok < 0) return "Stok tidak boleh negatif.";
  if (stok > 100) return "Stok maksimal 100.";
  await run("UPDATE buku SET Stok=? WHERE BukuID=?", [stok, id]);
  return "";
}

/* ----------------------------- Peminjaman ---------------------------- */

export async function idBukuDipinjam() {
  const rows = await q("SELECT DISTINCT BukuID FROM peminjaman WHERE StatusPeminjaman IN ('Dipinjam','Menunggu Konfirmasi','Menunggu Pengembalian')");
  return new Set(rows.map((r) => Number(r.BukuID)));
}

export async function pinjamBuku(userId, bukuId, hari = 3) {
  const lama = Math.min(30, Math.max(1, Number(hari) || 3));
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [mingguan] = await conn.execute(
      "SELECT COUNT(*) AS c FROM peminjaman WHERE UserID=? AND YEARWEEK(TanggalPeminjaman, 1)=YEARWEEK(CURDATE(), 1)",
      [userId]
    );
    if (Number(mingguan[0]?.c ?? 0) >= 3) {
      await conn.rollback();
      return "Batas peminjaman minggu ini sudah tercapai (maksimal 3 buku per minggu).";
    }

    const [bukuRows] = await conn.execute(
      "SELECT BukuID, COALESCE(Stok,1) AS Stok FROM buku WHERE BukuID=? FOR UPDATE",
      [bukuId]
    );
    const buku = bukuRows[0];
    if (!buku) {
      await conn.rollback();
      return "Buku tidak ditemukan.";
    }
    if (Number(buku.Stok) <= 0) {
      await conn.rollback();
      return "Stok buku habis. Tidak dapat dipinjam.";
    }

    const [punya] = await conn.execute(
      "SELECT 1 FROM peminjaman WHERE UserID=? AND BukuID=? AND StatusPeminjaman IN ('Dipinjam','Menunggu Konfirmasi','Menunggu Pengembalian') LIMIT 1",
      [userId, bukuId]
    );
    if (punya.length > 0) {
      await conn.rollback();
      return "Anda sudah memiliki peminjaman aktif/pending untuk buku ini.";
    }

    await conn.execute(
      `INSERT INTO peminjaman (UserID,BukuID,TanggalPeminjaman,TanggalPengembalian,StatusPeminjaman)
       VALUES (?,?,CURDATE(),DATE_ADD(CURDATE(),INTERVAL ${lama} DAY),'Menunggu Konfirmasi')`,
      [userId, bukuId]
    );

    await conn.commit();
    return "";
  } catch {
    await conn.rollback();
    return "Peminjaman gagal diproses. Silakan coba lagi.";
  } finally {
    conn.release();
  }
}

export async function konfirmasiPinjam(peminjamanId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      "SELECT BukuID FROM peminjaman WHERE PeminjamanID=? AND StatusPeminjaman='Menunggu Konfirmasi' FOR UPDATE",
      [peminjamanId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return "Permintaan peminjaman tidak ditemukan.";
    }
    const bukuId = rows[0].BukuID;
    const [bukuRows] = await conn.execute("SELECT COALESCE(Stok,1) AS Stok FROM buku WHERE BukuID=? FOR UPDATE", [bukuId]);
    if (!bukuRows[0] || Number(bukuRows[0].Stok) <= 0) {
      await conn.rollback();
      return "Stok buku habis, tidak bisa dikonfirmasi.";
    }
    await conn.execute("UPDATE peminjaman SET StatusPeminjaman='Dipinjam' WHERE PeminjamanID=?", [peminjamanId]);
    await conn.execute("UPDATE buku SET Stok = Stok - 1 WHERE BukuID=?", [bukuId]);
    await conn.commit();
    return "";
  } catch {
    await conn.rollback();
    return "Gagal mengonfirmasi peminjaman.";
  } finally {
    conn.release();
  }
}

export async function tolakPinjam(peminjamanId) {
  const result = await run(
    "UPDATE peminjaman SET StatusPeminjaman='Ditolak' WHERE PeminjamanID=? AND StatusPeminjaman='Menunggu Konfirmasi'",
    [peminjamanId]
  );
  return result.affectedRows > 0 ? "" : "Permintaan peminjaman tidak ditemukan.";
}

export async function kembalikanBuku(peminjamanId, userId) {
  const result = await run(
    "UPDATE peminjaman SET StatusPeminjaman='Menunggu Pengembalian' WHERE PeminjamanID=? AND UserID=? AND StatusPeminjaman='Dipinjam'",
    [peminjamanId, userId]
  );
  return result.affectedRows > 0 ? "" : "Peminjaman tidak ditemukan atau tidak bisa diminta pengembaliannya.";
}

export async function konfirmasiPengembalian(peminjamanId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      "SELECT BukuID FROM peminjaman WHERE PeminjamanID=? AND StatusPeminjaman='Menunggu Pengembalian' FOR UPDATE",
      [peminjamanId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return "Permintaan pengembalian tidak ditemukan.";
    }
    await conn.execute(
      "UPDATE peminjaman SET StatusPeminjaman='Dikembalikan', TanggalDikembalikan=CURDATE() WHERE PeminjamanID=?",
      [peminjamanId]
    );
    await conn.execute("UPDATE buku SET Stok = Stok + 1 WHERE BukuID=?", [rows[0].BukuID]);
    await conn.commit();
    return "";
  } catch {
    await conn.rollback();
    return "Gagal mengonfirmasi pengembalian.";
  } finally {
    conn.release();
  }
}

export async function tolakPengembalian(peminjamanId) {
  const result = await run(
    "UPDATE peminjaman SET StatusPeminjaman='Dipinjam' WHERE PeminjamanID=? AND StatusPeminjaman='Menunggu Pengembalian'",
    [peminjamanId]
  );
  return result.affectedRows > 0 ? "" : "Permintaan pengembalian tidak ditemukan.";
}

export async function peminjamanMilik(userId) {
  return q(
    `SELECT p.*, b.Judul, b.Penulis
     FROM peminjaman p JOIN buku b ON b.BukuID=p.BukuID
     WHERE p.UserID=?
     ORDER BY FIELD(p.StatusPeminjaman,'Menunggu Konfirmasi','Menunggu Pengembalian','Dipinjam','Dikembalikan','Ditolak'), p.PeminjamanID DESC`,
    [userId]
  );
}

export async function peminjamanTerbaru(limit = 6) {
  const n = Math.max(1, Math.min(50, Number(limit) || 6));
  return q(
    `SELECT p.*, b.Judul, u.NamaLengkap
     FROM peminjaman p
     JOIN buku b ON b.BukuID=p.BukuID
     JOIN user u ON u.UserID=p.UserID
     ORDER BY p.PeminjamanID DESC
     LIMIT ${n}`
  );
}

export async function semuaPeminjaman(limit = 200) {
  const n = Math.max(1, Math.min(500, Number(limit) || 200));
  return q(
    `SELECT p.*, b.Judul, u.NamaLengkap
     FROM peminjaman p
     JOIN buku b ON b.BukuID=p.BukuID
     JOIN user u ON u.UserID=p.UserID
     ORDER BY p.PeminjamanID DESC
     LIMIT ${n}`
  );
}

export async function laporanPeminjaman(dari, sampai, status = "") {
  let sql = `SELECT p.*, b.Judul, u.NamaLengkap
             FROM peminjaman p
             JOIN buku b ON b.BukuID=p.BukuID
             JOIN user u ON u.UserID=p.UserID
             WHERE p.TanggalPeminjaman BETWEEN ? AND ?`;
  const params = [dari, sampai];
  if (status !== "") {
    sql += " AND p.StatusPeminjaman=?";
    params.push(status);
  }
  return q(sql + " ORDER BY p.TanggalPeminjaman DESC, p.PeminjamanID DESC", params);
}

export async function hitungStatistik() {
  const rows = await q(
    `SELECT
       (SELECT COUNT(*) FROM buku) AS buku,
       (SELECT COUNT(*) FROM user) AS pengguna,
       (SELECT COUNT(*) FROM peminjaman WHERE StatusPeminjaman='Dipinjam') AS aktif,
       (SELECT COUNT(*) FROM peminjaman WHERE StatusPeminjaman='Dikembalikan') AS dikembalikan,
       (SELECT COUNT(*) FROM peminjaman WHERE StatusPeminjaman='Dipinjam' AND TanggalPengembalian < CURDATE()) AS terlambat,
       (SELECT COUNT(*) FROM peminjaman) AS total`
  );
  return rows[0];
}

/* --------------------------- Koleksi pribadi ------------------------- */

export async function koleksiPribadi(userId) {
  return q(
    `SELECT k.KoleksiID, b.BukuID, b.Judul, b.Penulis, b.Penerbit, b.TahunTerbit, b.CoverURL, b.Sinopsis, b.FileDigital
     FROM koleksipribadi k
     JOIN buku b ON b.BukuID = k.BukuID
     WHERE k.UserID=?
     ORDER BY k.KoleksiID DESC`,
    [userId]
  );
}

export async function sudahDiPortofolio(userId, bukuId) {
  const rows = await q("SELECT 1 FROM koleksipribadi WHERE UserID=? AND BukuID=? LIMIT 1", [
    userId,
    bukuId,
  ]);
  return rows.length > 0;
}

export async function tambahPortofolio(userId, bukuId) {
  if (!(await findBuku(bukuId))) return "Buku tidak ditemukan.";
  if (await sudahDiPortofolio(userId, bukuId)) return "Buku sudah ada di portofolio.";
  await run("INSERT INTO koleksipribadi (UserID,BukuID) VALUES (?,?)", [userId, bukuId]);
  return "";
}

export async function hapusPortofolio(userId, koleksiId) {
  const result = await run("DELETE FROM koleksipribadi WHERE KoleksiID=? AND UserID=?", [
    koleksiId,
    userId,
  ]);
  return result.affectedRows > 0;
}

/* -------------------------------- User ------------------------------- */

export async function semuaUser() {
  try {
    return await q(
      "SELECT UserID, Username, Email, NamaLengkap, Alamat, Role, FotoProfil, IsBlocked, EmailTerverifikasi, NoTelepon FROM user ORDER BY Role, NamaLengkap"
    );
  } catch {
    return await q(
      "SELECT UserID, Username, Email, NamaLengkap, Alamat, Role FROM user ORDER BY Role, NamaLengkap"
    );
  }
}

export async function buatUser(data, role = "peminjam") {
  const nama = String(data.nama ?? "").trim();
  const username = String(data.username ?? "").trim();
  const email = String(data.email ?? "").trim();
  const password = String(data.password ?? "");
  const alamat = String(data.alamat ?? "").trim();
  const telepon = String(data.telepon ?? "").trim();

  if (nama === "") return "Nama lengkap wajib diisi.";
  if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) {
    return "Username 3-30 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah, atau strip.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Format email tidak valid.";
  if (!/^[0-9+()\-\s]{8,20}$/.test(telepon)) return "Nomor telepon wajib diisi (8-20 karakter, boleh angka/+()/spasi/-).";
  if (password.length < 6) return "Kata sandi minimal 6 karakter.";
  if (!["administrator", "petugas", "peminjam"].includes(role)) role = "peminjam";

  const usernameDipakai = await q("SELECT 1 FROM user WHERE Username=?", [username]);
  if (usernameDipakai.length > 0) return "Username sudah dipakai.";
  const emailDipakai = await q("SELECT 1 FROM user WHERE Email=?", [email]);
  if (emailDipakai.length > 0) return "Email sudah terdaftar.";

  const hash = await bcrypt.hash(password, 10);
  await run(
    "INSERT INTO user (Username,Password,Email,NamaLengkap,Alamat,Role,NoTelepon) VALUES (?,?,?,?,?,?,?)",
    [username, hash, email, nama, alamat, role, telepon]
  );
  return "";
}

export async function setBlokirUser(targetUserId, blokir, actorId) {
  const id = Number(targetUserId);
  if (!id) return "Pengguna tidak valid.";
  if (id === Number(actorId)) return "Anda tidak bisa memblokir akun sendiri.";
  const rows = await q("SELECT UserID, Role FROM user WHERE UserID=?", [id]);
  if (!rows[0]) return "Pengguna tidak ditemukan.";
  await run("UPDATE user SET IsBlocked=? WHERE UserID=?", [blokir ? 1 : 0, id]);
  return "";
}

export async function hapusUser(targetUserId, actorId) {
  const id = Number(targetUserId);
  if (!id) return "Pengguna tidak valid.";
  if (id === Number(actorId)) return "Anda tidak bisa menghapus akun sendiri.";
  const rows = await q("SELECT UserID FROM user WHERE UserID=?", [id]);
  if (!rows[0]) return "Pengguna tidak ditemukan.";
  const aktif = await q(
    "SELECT 1 FROM peminjaman WHERE UserID=? AND StatusPeminjaman IN ('Dipinjam','Menunggu Konfirmasi','Menunggu Pengembalian') LIMIT 1",
    [id]
  );
  if (aktif.length > 0) return "Pengguna masih memiliki peminjaman aktif/pending.";
  await run("DELETE FROM koleksipribadi WHERE UserID=?", [id]);
  await run("DELETE FROM ulasanbuku WHERE UserID=?", [id]);
  await run("DELETE FROM peminjaman WHERE UserID=?", [id]);
  await run("DELETE FROM user WHERE UserID=?", [id]);
  return "";
}

export async function ubahPasswordUser(userId, passwordLama, passwordBaru) {
  if (String(passwordBaru).length < 6) return "Kata sandi baru minimal 6 karakter.";
  const rows = await q("SELECT Password FROM user WHERE UserID=?", [userId]);
  const user = rows[0];
  if (!user) return "Pengguna tidak ditemukan.";
  let cocok = false;
  try {
    cocok = await bcrypt.compare(String(passwordLama ?? ""), String(user.Password));
  } catch {
    cocok = false;
  }
  if (!cocok) return "Kata sandi lama salah.";
  const hash = await bcrypt.hash(String(passwordBaru), 10);
  await run("UPDATE user SET Password=? WHERE UserID=?", [hash, userId]);
  return "";
}

/**
 * Reset kata sandi oleh administrator: tidak memerlukan kata sandi lama.
 * Dipakai saat pengguna lupa kata sandi dan melapor ke administrator.
 */
export async function resetPasswordUser(userId, passwordBaru) {
  const id = Number(userId);
  if (!id) return "Pengguna tidak valid.";

  const sandi = String(passwordBaru ?? "");
  if (sandi.length < 6) return "Kata sandi baru minimal 6 karakter.";
  if (sandi.length > 72) return "Kata sandi maksimal 72 karakter.";

  const rows = await q("SELECT UserID FROM user WHERE UserID=?", [id]);
  if (!rows[0]) return "Pengguna tidak ditemukan.";

  const hash = await bcrypt.hash(sandi, 10);
  await run("UPDATE user SET Password=? WHERE UserID=?", [hash, id]);
  return "";
}

/* -------------------------------- Auth ------------------------------- */

export async function cariUser(username) {
  const rows = await q("SELECT * FROM user WHERE Username=?", [username]);
  return rows[0] ?? null;
}

/* ----------------------------- Profil -------------------------------- */

export async function updateProfilUser(userId, data) {
  const nama = String(data.nama ?? "").trim();
  const alamat = String(data.alamat ?? "").trim();
  const fotoProfil = String(data.fotoProfil ?? "").trim();

  if (nama === "") return { error: "Nama lengkap wajib diisi." };
  if (nama.length > 100) return { error: "Nama lengkap terlalu panjang (maks. 100 karakter)." };
  if (alamat.length > 500) return { error: "Alamat terlalu panjang (maks. 500 karakter)." };
  if (fotoProfil.length > 500) return { error: "URL foto profil terlalu panjang." };

  await run(
    "UPDATE user SET NamaLengkap=?, Alamat=?, FotoProfil=? WHERE UserID=?",
    [nama, alamat !== "" ? alamat : null, fotoProfil !== "" ? fotoProfil : null, userId]
  );
  return { error: "" };
}

/* --------------------------- Akun Google ----------------------------- */

export async function findUserByGoogleSub(sub) {
  const rows = await q("SELECT * FROM user WHERE GoogleSub=? LIMIT 1", [sub]);
  return rows[0] ?? null;
}

export async function findUserByEmail(email) {
  const rows = await q(
    "SELECT * FROM user WHERE LOWER(Email)=LOWER(?) ORDER BY UserID LIMIT 1",
    [String(email).trim()]
  );
  return rows[0] ?? null;
}

export async function linkGoogleAccount(userId, sub) {
  await run("UPDATE user SET GoogleSub=?, EmailTerverifikasi=1 WHERE UserID=?", [sub, userId]);
}

async function usernameTersedia(username) {
  const rows = await q("SELECT 1 FROM user WHERE Username=? LIMIT 1", [username]);
  return rows.length === 0;
}

export async function createGoogleUser({ sub, email, name }) {
  const dasar =
    String(email)
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "")
      .slice(0, 24) || "pengguna";
  const awalan = dasar.length >= 3 ? dasar : `pengguna${dasar}`;

  let username = awalan;
  for (let i = 0; i < 50 && !(await usernameTersedia(username)); i++) {
    username = `${awalan.slice(0, 26)}${i + 2}`;
  }

  const nama = String(name ?? "").trim().slice(0, 100) || username;
  const password = await bcrypt.hash(randomBytes(24).toString("hex"), 10);

  const hasil = await run(
    `INSERT INTO user (Username,Password,Email,NamaLengkap,Alamat,Role,GoogleSub,EmailTerverifikasi)
     VALUES (?,?,?,?,?,?,?,1)`,
    [username, password, String(email).trim(), nama, "", "peminjam", sub]
  );

  const rows = await q("SELECT * FROM user WHERE UserID=?", [hasil.insertId]);
  return rows[0] ?? null;
}

/* -------------------------- Keamanan & audit ------------------------- */

export async function statusKunciLogin(keys, jendelaMenit) {
  await ensureSecuritySchema();
  const daftar = [...new Set(keys.map((k) => String(k ?? "").slice(0, 191)))].filter(Boolean);
  if (daftar.length === 0) return [];
  const tanda = daftar.map(() => "?").join(",");
  return q(
    `SELECT AttemptKey, COUNT(*) AS Gagal,
            TIMESTAMPDIFF(SECOND, MAX(Waktu), NOW()) AS DetikSejak
     FROM login_attempt
     WHERE AttemptKey IN (${tanda}) AND Berhasil=0
       AND Waktu >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
     GROUP BY AttemptKey`,
    [...daftar, jendelaMenit]
  );
}

export async function catatPercobaanLogin(keys, username, berhasil) {
  await ensureSecuritySchema();
  const daftar = [...new Set(keys.map((k) => String(k ?? "").slice(0, 191)))].filter(Boolean);
  if (daftar.length === 0) return;

  const values = daftar.map(() => "(?,?,?)").join(",");
  await run(
    `INSERT INTO login_attempt (AttemptKey, Username, Berhasil) VALUES ${values}`,
    daftar.flatMap((k) => [k, String(username ?? "").slice(0, 191) || null, berhasil ? 1 : 0])
  );

  // Bersihkan riwayat lama agar tabel tidak tumbuh tanpa batas.
  await run(
    "DELETE FROM login_attempt WHERE Waktu < DATE_SUB(NOW(), INTERVAL 7 DAY)"
  );
}

export async function tulisAudit({ userId = null, username = "", aksi = "", detail = "", ip = "" }) {
  await ensureSecuritySchema();
  await run(
    "INSERT INTO audit_log (UserID, Username, Aksi, Detail, IP) VALUES (?,?,?,?,?)",
    [
      userId == null ? null : Number(userId),
      String(username || "").slice(0, 191) || null,
      String(aksi || "LAIN").slice(0, 100),
      String(detail || "").slice(0, 4000) || null,
      String(ip || "").slice(0, 100) || null,
    ]
  );
}

export async function auditTerbaru(limit = 100) {
  await ensureSecuritySchema();
  const n = Math.max(1, Math.min(500, Number(limit) || 100));
  return q(
    `SELECT AuditID, Waktu, UserID, Username, Aksi, Detail, IP
     FROM audit_log
     ORDER BY AuditID DESC
     LIMIT ${n}`
  );
}


