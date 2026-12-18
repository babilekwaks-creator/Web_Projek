# Perpustakaan Digital (Next.js + MySQL)

Aplikasi peminjaman buku perpustakaan dengan tiga level akses: **Administrator**, **Petugas**, dan **Peminjam**. Versi ini adalah hasil migrasi dari aplikasi PHP lama ke **Next.js 16 (App Router)** dengan database MySQL yang sama (`digitallibrary`).

## Menjalankan

1. Jalankan **MySQL** dari XAMPP Control Panel (Apache tidak diperlukan).
2. Buat database `digitallibrary` lalu impor `digitallibrary.seed.sql` untuk instalasi baru. File `digitallibrary.sql` adalah dump lama yang masih berisi akun/contoh transaksi — **jangan dipakai untuk produksi**.
3. Salin `.env.example` menjadi `.env.local` bila ingin mengubah kredensial (default: `root` tanpa kata sandi, database `digitallibrary`).
4. Pasang dependensi lalu jalankan server:

   ```bash
   npm install
   npm run dev
   ```

5. Buka **http://localhost:3000** (bukan lewat Apache di `htdocs`).

Untuk mode produksi:

```bash
npm run build
npm start
```

## Verifikasi email dengan akun Google

Pendaftaran pengguna baru **wajib memakai akun Google asli** (email harus `email_verified`).
Siapkan OAuth Client ID/Secret dari Google Cloud Console lalu isi `.env.local` —
langkah lengkap ada di [`docs/google-oauth.md`](docs/google-oauth.md).

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

Akun lama (admin, petugas, peminjam) tetap bisa masuk dengan username + password.

> **Catatan keamanan produksi:** `SESSION_SECRET` wajib berisi string acak panjang (minimal 32 karakter). Aplikasi akan menolak start di mode produksi jika tidak diisi.

## Administrator pertama (setelah impor seed bersih)

Seed tidak berisi akun apa pun. Buat hash kata sandi dulu:

```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('GANTI_DENGAN_SANDI_KUAT', 10))"
```

Lalu jalankan SQL berikut (ganti nilai dengan data Anda dan hash dari perintah di atas):

```sql
INSERT INTO user
  (Username, Password, Email, NamaLengkap, Alamat, Role, NoTelepon)
VALUES
  ('admin', 'HASH_DARI_PERINTAH_DI_ATAS', 'admin@domain-sekolah.id', 'Administrator', '', 'administrator', '0000000000');
```

Akun lain dibuat dari halaman **Pengguna** oleh administrator, atau via pendaftaran Google untuk peminjam.

## Akun demo lama

Dump database lama tidak disertakan di repo ini karena berisi data pengguna. Gunakan `digitallibrary.seed.sql` untuk instalasi baru, lalu buat akun administrator sendiri seperti langkah di atas. Jangan pernah memakai kredensial bawaan/contoh untuk produksi.

## Fitur

| Fitur | Administrator | Petugas | Peminjam |
|---|---|---|---|
| Login / Logout | ✔ | ✔ | ✔ |
| Login & daftar dengan Google (email terverifikasi) | ✔ | ✔ | ✔ |
| Beranda (statistik) | ✔ | ✔ | ✔ |
| Data buku (CRUD + sinopsis + upload cover + stok) | ✔ | ✔ | — |
| Tambah pengguna | ✔ | — | — |
| Reset kata sandi pengguna yang lupa password (khusus admin) | ✔ | — | — |
| Ganti kata sandi sendiri lewat Pengaturan | ✔ | ✔ | ✔ |
| Log audit aksi sensitif | ✔ | - | - |
| Katalog & peminjaman | — | — | ✔ |
| Portofolio pribadi | — | — | ✔ |
| Transaksi peminjaman | ✔ | ✔ | — |
| Laporan + cetak | ✔ | ✔ | — |

Lupa kata sandi tidak bisa direset sendiri: peminjam/petugas harus melapor ke administrator. Administrator mereset lewat halaman **Pengguna** → tombol **Reset sandi** pada baris pengguna, lalu menyampaikan kata sandi baru secara pribadi.

Keamanan tambahan: login dibatasi 5 kali gagal per IP **dan** per kombinasi username+IP dalam 15 menit, lalu dikunci 15 menit. Riwayat percobaan dan aksi sensitif tersimpan di tabel `login_attempt` dan `audit_log`; administrator bisa membukanya dari halaman **Pengaturan akun** → kartu **Log audit**. Log audit menyimpan IP best-effort dari header forwarding umum (mis. X-Forwarded-For/X-Real-IP/CF-Connecting-IP) bila ada; jika akses langsung tanpa proxy, akan tercatat sebagai direct (IP socket tidak tersedia dari Server Action Next.js). Untuk **rate-limit login**, header forwarding **tidak dipercaya secara default**. Jika aplikasi berada di belakang reverse proxy tepercaya yang menimpa header tersebut, set `TRUST_PROXY=true` di `.env.local`; jika tidak, biarkan `false` agar penyerang tidak bisa menyiasati batas login dengan header palsu.

Aturan bisnis yang dipertahankan: maksimal 3 peminjaman per minggu, satu peminjaman aktif per buku per pengguna, stok berkurang/bertambah otomatis, masa pinjam 3 hari, dan cover maksimal 2 MB (JPG/PNG/WebP, divalidasi juga dari isi file/magic bytes).

## Alur sistem (flowchart)

Kode Mermaid untuk alur **siswa/peminjam** dan **admin/petugas** tersedia sebagai file teks:

- [`docs/flowchart.md`](docs/flowchart.md) — versi Markdown (blok Mermaid, bisa langsung dirender)
- [`docs/flowchart-siswa.mmd`](docs/flowchart-siswa.mmd)
- [`docs/flowchart-admin.mmd`](docs/flowchart-admin.mmd)

Tempel isinya ke [Mermaid Live Editor](https://mermaid.live) atau blok ` ```mermaid ` di Markdown. Tidak ada halaman JavaScript tambahan untuk diagram ini.

## Struktur

- `app/` — halaman App Router (`login`, `register`, `dashboard`, `buku`, `pinjam`, `portofolio`, `transaksi`, `laporan`, `audit`).
- `docs/flowchart-siswa.mmd` dan `docs/flowchart-admin.mmd` — kode Mermaid alur sistem.
- `lib/db.js` — connection pool `mysql2`.
- `lib/auth.js` — sesi cookie bertanda tangan HMAC + sidik jari password + pemeriksaan role.
- `lib/google.js` — OAuth Google + verifikasi `id_token` (RS256, issuer, audience, `email_verified`).
- `lib/actions.js` - Server Actions (login, register oleh admin, CRUD buku, pinjam/kembali, portofolio).
- `proxy.js` - header keamanan HTTP dasar untuk semua halaman.
- `app/api/auth/google/` — route awal OAuth dan callback-nya.
- `lib/queries.js` — query, aturan transaksi, rate limit login, dan audit.
- `lib/request.js` — pembaca IP dari header request.
- `digitallibrary.seed.sql` — seed bersih untuk instalasi baru (tanpa akun/contoh transaksi).
- `public/assets/covers/` — file cover buku.
- `app/theme.css` — tampilan (diadaptasi dari `assets/style.css` versi PHP).
