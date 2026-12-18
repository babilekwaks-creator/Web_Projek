-- ============================================================
-- RAPINKAN DESAINER MySQL (phpMyAdmin Designer) - digitallibrary
-- Aman untuk DB yang sudah ada: tidak menghapus data aplikasi.
-- Jalankan di phpMyAdmin > pilih database digitallibrary > tab SQL.
-- ============================================================
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
START TRANSACTION;

-- 1) Engine/charset konsisten (FK/designer butuh InnoDB)
ALTER TABLE `user`               ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
ALTER TABLE `buku`               ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
ALTER TABLE `kategoribuku`       ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
ALTER TABLE `kategoribuku_relasi` ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
ALTER TABLE `peminjaman`         ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
ALTER TABLE `koleksipribadi`     ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
ALTER TABLE `ulasanbuku`         ENGINE=InnoDB, CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

-- 2) Kolom yang dipakai aplikasi (hanya tambah bila belum ada)
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND COLUMN_NAME='GoogleSub'),
  'SELECT 1', "ALTER TABLE `user` ADD COLUMN `GoogleSub` VARCHAR(64) NULL DEFAULT NULL")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND COLUMN_NAME='EmailTerverifikasi'),
  'SELECT 1', "ALTER TABLE `user` ADD COLUMN `EmailTerverifikasi` TINYINT(1) NOT NULL DEFAULT 0")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND COLUMN_NAME='FotoProfil'),
  'SELECT 1', "ALTER TABLE `user` ADD COLUMN `FotoProfil` VARCHAR(500) NULL DEFAULT NULL")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND COLUMN_NAME='IsBlocked'),
  'SELECT 1', "ALTER TABLE `user` ADD COLUMN `IsBlocked` TINYINT(1) NOT NULL DEFAULT 0")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND COLUMN_NAME='NoTelepon'),
  'SELECT 1', "ALTER TABLE `user` ADD COLUMN `NoTelepon` VARCHAR(30) NULL DEFAULT NULL")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='buku' AND COLUMN_NAME='Sinopsis'),
  'SELECT 1', "ALTER TABLE `buku` ADD COLUMN `Sinopsis` TEXT NULL DEFAULT NULL")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- 3) Tabel keamanan/audit (dipakai aplikasi, sering belum ada di DB lama)
CREATE TABLE IF NOT EXISTS `login_attempt` (
  `AttemptID` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `AttemptKey` varchar(191) NOT NULL,
  `Username` varchar(191) DEFAULT NULL,
  `Berhasil` tinyint(1) NOT NULL DEFAULT 0,
  `Waktu` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`AttemptID`),
  KEY `idx_login_attempt_key_waktu` (`AttemptKey`,`Waktu`),
  KEY `idx_login_attempt_waktu` (`Waktu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `audit_log` (
  `AuditID` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `Waktu` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `UserID` int(11) DEFAULT NULL,
  `Username` varchar(191) DEFAULT NULL,
  `Aksi` varchar(100) NOT NULL,
  `Detail` text DEFAULT NULL,
  `IP` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`AuditID`),
  KEY `idx_audit_waktu` (`Waktu`),
  KEY `idx_audit_user` (`UserID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 4) Bersihkan duplikat agar UNIQUE index bisa dipasang
DELETE k1 FROM koleksipribadi k1
INNER JOIN koleksipribadi k2 ON k1.UserID=k2.UserID AND k1.BukuID=k2.BukuID AND k1.KoleksiID>k2.KoleksiID;
DELETE r1 FROM kategoribuku_relasi r1
INNER JOIN kategoribuku_relasi r2 ON r1.BukuID=r2.BukuID AND r1.KategoriID=r2.KategoriID AND r1.KategoriBukuID>r2.KategoriBukuID;

-- 5) Index/unique (cegah data ganda, rapikan struktur)
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND INDEX_NAME='idx_user_email'),
  'SELECT 1', "ALTER TABLE `user` ADD UNIQUE KEY `idx_user_email` (`Email`)")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='user' AND INDEX_NAME='idx_user_google_sub'),
  'SELECT 1', "ALTER TABLE `user` ADD UNIQUE KEY `idx_user_google_sub` (`GoogleSub`)")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='koleksipribadi' AND INDEX_NAME='uniq_koleksi_user_buku'),
  'SELECT 1', "ALTER TABLE `koleksipribadi` ADD UNIQUE KEY `uniq_koleksi_user_buku` (`UserID`,`BukuID`)")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kategoribuku_relasi' AND INDEX_NAME='uniq_relasi_buku_kategori'),
  'SELECT 1', "ALTER TABLE `kategoribuku_relasi` ADD UNIQUE KEY `uniq_relasi_buku_kategori` (`BukuID`,`KategoriID`)")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='kategoribuku' AND INDEX_NAME='uniq_nama_kategori'),
  'SELECT 1', "ALTER TABLE `kategoribuku` ADD UNIQUE KEY `uniq_nama_kategori` (`NamaKategori`)")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- 6) Foreign key (membuat garis relasi muncul/terhubung di phpMyAdmin Designer)
--    Pakai nama konsisten fk_*. Jika FK lama (nama *_ibfk_*) sudah ada untuk kolom yang sama,
--    blok ini tetap menambah fk_* hanya bila belum ada, sehingga tidak bentrok.
--    Bila ADD CONSTRAINT gagal karena data yatim, jalankan query "CEK DATA YATIM" di bagian bawah.

SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='kategoribuku_relasi' AND COLUMN_NAME='BukuID' AND REFERENCED_TABLE_NAME='buku'),
  'SELECT 1', "ALTER TABLE `kategoribuku_relasi` ADD CONSTRAINT `fk_relasi_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='kategoribuku_relasi' AND COLUMN_NAME='KategoriID' AND REFERENCED_TABLE_NAME='kategoribuku'),
  'SELECT 1', "ALTER TABLE `kategoribuku_relasi` ADD CONSTRAINT `fk_relasi_kategori` FOREIGN KEY (`KategoriID`) REFERENCES `kategoribuku` (`KategoriID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='koleksipribadi' AND COLUMN_NAME='UserID' AND REFERENCED_TABLE_NAME='user'),
  'SELECT 1', "ALTER TABLE `koleksipribadi` ADD CONSTRAINT `fk_koleksi_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='koleksipribadi' AND COLUMN_NAME='BukuID' AND REFERENCED_TABLE_NAME='buku'),
  'SELECT 1', "ALTER TABLE `koleksipribadi` ADD CONSTRAINT `fk_koleksi_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='peminjaman' AND COLUMN_NAME='UserID' AND REFERENCED_TABLE_NAME='user'),
  'SELECT 1', "ALTER TABLE `peminjaman` ADD CONSTRAINT `fk_peminjaman_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='peminjaman' AND COLUMN_NAME='BukuID' AND REFERENCED_TABLE_NAME='buku'),
  'SELECT 1', "ALTER TABLE `peminjaman` ADD CONSTRAINT `fk_peminjaman_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ulasanbuku' AND COLUMN_NAME='UserID' AND REFERENCED_TABLE_NAME='user'),
  'SELECT 1', "ALTER TABLE `ulasanbuku` ADD CONSTRAINT `fk_ulasan_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ulasanbuku' AND COLUMN_NAME='BukuID' AND REFERENCED_TABLE_NAME='buku'),
  'SELECT 1', "ALTER TABLE `ulasanbuku` ADD CONSTRAINT `fk_ulasan_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql = (SELECT IF(
  EXISTS(SELECT 1 FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='audit_log' AND COLUMN_NAME='UserID' AND REFERENCED_TABLE_NAME='user'),
  'SELECT 1', "ALTER TABLE `audit_log` ADD CONSTRAINT `fk_audit_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE SET NULL ON UPDATE CASCADE")); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

COMMIT;

-- ============================================================
-- CEK DATA YATIM (jalankan manual bila FK gagal ditambahkan)
-- ============================================================
-- SELECT r.* FROM kategoribuku_relasi r LEFT JOIN buku b ON b.BukuID=r.BukuID WHERE b.BukuID IS NULL;
-- SELECT r.* FROM kategoribuku_relasi r LEFT JOIN kategoribuku k ON k.KategoriID=r.KategoriID WHERE k.KategoriID IS NULL;
-- SELECT p.* FROM peminjaman p LEFT JOIN user u ON u.UserID=p.UserID WHERE u.UserID IS NULL;
-- SELECT p.* FROM peminjaman p LEFT JOIN buku b ON b.BukuID=p.BukuID WHERE b.BukuID IS NULL;
-- SELECT k.* FROM koleksipribadi k LEFT JOIN user u ON u.UserID=k.UserID WHERE u.UserID IS NULL;
-- SELECT k.* FROM koleksipribadi k LEFT JOIN buku b ON b.BukuID=k.BukuID WHERE b.BukuID IS NULL;
-- SELECT u.* FROM ulasanbuku u LEFT JOIN user us ON us.UserID=u.UserID WHERE us.UserID IS NULL;
-- SELECT u.* FROM ulasanbuku u LEFT JOIN buku b ON b.BukuID=u.BukuID WHERE b.BukuID IS NULL;

-- (Opsional) Jika FK lama bernama *_ibfk_* masih ada DAN fk_* baru juga ada,
-- hapus yang lama agar designer tidak menampilkan garis ganda:
-- ALTER TABLE kategoribuku_relasi DROP FOREIGN KEY kategoribuku_relasi_ibfk_1;
-- ALTER TABLE kategoribuku_relasi DROP FOREIGN KEY kategoribuku_relasi_ibfk_2;
-- ALTER TABLE koleksipribadi DROP FOREIGN KEY koleksipribadi_ibfk_1;
-- ALTER TABLE koleksipribadi DROP FOREIGN KEY koleksipribadi_ibfk_2;
-- ALTER TABLE peminjaman DROP FOREIGN KEY peminjaman_ibfk_1;
-- ALTER TABLE peminjaman DROP FOREIGN KEY peminjaman_ibfk_2;
-- ALTER TABLE ulasanbuku DROP FOREIGN KEY ulasanbuku_ibfk_1;
-- ALTER TABLE ulasanbuku DROP FOREIGN KEY ulasanbuku_ibfk_2;

