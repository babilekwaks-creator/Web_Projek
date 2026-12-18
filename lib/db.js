import mysql from 'mysql2/promise';

const globalForDb = globalThis;

export const pool =
  globalForDb.__pdPool ??
  mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'digitallibrary',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.__pdPool = pool;
}

// SELECT -> array baris
export async function q(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// INSERT/UPDATE/DELETE -> ResultSetHeader
export async function run(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}

/**
 * Kolom tambahan untuk verifikasi Google. Dibuat otomatis saat pertama
 * dibutuhkan (aman untuk instalasi lama, tidak mengubah data yang ada).
 */
let googleSchemaReady;

export function ensureGoogleSchema() {
  if (!googleSchemaReady) {
    googleSchemaReady = (async () => {
      const kolom = await q('SHOW COLUMNS FROM user');
      const nama = new Set(kolom.map((k) => k.Field));

      if (!nama.has('GoogleSub')) {
        await run('ALTER TABLE user ADD COLUMN GoogleSub VARCHAR(64) NULL');
      }
      if (!nama.has('EmailTerverifikasi')) {
        await run('ALTER TABLE user ADD COLUMN EmailTerverifikasi TINYINT(1) NOT NULL DEFAULT 0');
      }
      try {
        await run('CREATE UNIQUE INDEX idx_user_google_sub ON user (GoogleSub)');
      } catch {
        // indeks sudah ada
      }
    })().catch((error) => {
      googleSchemaReady = undefined;
      throw error;
    });
  }
  return googleSchemaReady;
}

/**
 * Kolom sinopsis & file digital buku. Ditambahkan otomatis pada instalasi lama
 * sehingga data buku yang sudah ada tidak hilang.
 */
let bookSchemaReady;

export function ensureBookSchema() {
  if (!bookSchemaReady) {
    bookSchemaReady = (async () => {
      const kolom = await q('SHOW COLUMNS FROM buku');
      const nama = new Set(kolom.map((k) => k.Field));
      if (!nama.has('Sinopsis')) {
        await run('ALTER TABLE buku ADD COLUMN Sinopsis TEXT NULL');
      }
      if (!nama.has('FileDigital')) {
        await run('ALTER TABLE buku ADD COLUMN FileDigital VARCHAR(500) NULL');
      }
    })().catch((error) => {
      bookSchemaReady = undefined;
      throw error;
    });
  }
  return bookSchemaReady;
}

/**
 * Kolom profil pengguna (foto). Ditambahkan otomatis pada instalasi lama.
 */
let userProfileSchemaReady;

export function ensureUserProfileSchema() {
  if (!userProfileSchemaReady) {
    userProfileSchemaReady = (async () => {
      const kolom = await q('SHOW COLUMNS FROM user');
      const nama = new Set(kolom.map((k) => k.Field));
      if (!nama.has('FotoProfil')) {
        await run('ALTER TABLE user ADD COLUMN FotoProfil VARCHAR(500) NULL');
      }
      if (!nama.has('IsBlocked')) {
        await run('ALTER TABLE user ADD COLUMN IsBlocked TINYINT(1) NOT NULL DEFAULT 0');
      }
      if (!nama.has('NoTelepon')) {
        await run('ALTER TABLE user ADD COLUMN NoTelepon VARCHAR(30) NULL');
      }
      try {
        await run('CREATE UNIQUE INDEX idx_user_email ON user (Email)');
      } catch {
        // indeks sudah ada, atau ada email duplikat lama yang harus dibersihkan manual
      }
    })().catch((error) => {
      userProfileSchemaReady = undefined;
      throw error;
    });
  }
  return userProfileSchemaReady;
}

/**
 * Tabel untuk rate limiting login dan jejak audit aksi sensitif.
 * Dibuat otomatis agar instalasi lama tidak perlu migrasi manual.
 */
let securitySchemaReady;

export function ensureSecuritySchema() {
  if (!securitySchemaReady) {
    securitySchemaReady = (async () => {
      await run(
        `CREATE TABLE IF NOT EXISTS login_attempt (
           AttemptID BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
           AttemptKey VARCHAR(191) NOT NULL,
           Username VARCHAR(191) DEFAULT NULL,
           Berhasil TINYINT(1) NOT NULL DEFAULT 0,
           Waktu DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
           PRIMARY KEY (AttemptID),
           KEY idx_login_attempt_key_waktu (AttemptKey, Waktu),
           KEY idx_login_attempt_waktu (Waktu)
         ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci`
      );
      await run(
        `CREATE TABLE IF NOT EXISTS audit_log (
           AuditID BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
           Waktu DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
           UserID INT DEFAULT NULL,
           Username VARCHAR(191) DEFAULT NULL,
           Aksi VARCHAR(100) NOT NULL,
           Detail TEXT DEFAULT NULL,
           IP VARCHAR(100) DEFAULT NULL,
           PRIMARY KEY (AuditID),
           KEY idx_audit_waktu (Waktu),
           KEY idx_audit_user (UserID)
         ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci`
      );
    })().catch((error) => {
      securitySchemaReady = undefined;
      throw error;
    });
  }
  return securitySchemaReady;
}

