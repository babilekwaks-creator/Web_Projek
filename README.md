# Perpustakaan Digital (Next.js + MySQL)

Aplikasi peminjaman buku perpustakaan dengan tiga level akses: **Administrator**, **Petugas**, dan **Peminjam**. Versi ini adalah hasil migrasi dari aplikasi PHP lama ke **Next.js 16 (App Router)** dengan database MySQL yang sama (`digitallibrary`).

## Menjalankan

1. Jalankan **MySQL** dari XAMPP Control Panel (Apache tidak diperlukan).
2. Pastikan database `digitallibrary` sudah ada beserta datanya (dump lama tersedia di `digitallibrary.sql`).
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

## Akun contoh (kata sandi: `password`)

| Level | Username |
|---|---|
| Administrator | admin |
| Petugas | petugas |
| Peminjam | siswa |

## Fitur

| Fitur | Administrator | Petugas | Peminjam |
|---|---|---|---|
| Login / Logout | ✔ | ✔ | ✔ |
| Login & daftar dengan Google (email terverifikasi) | ✔ | ✔ | ✔ |
| Beranda (statistik) | ✔ | ✔ | ✔ |
| Data buku (CRUD + sinopsis + upload cover + stok) | ✔ | ✔ | — |
| Tambah pengguna | ✔ | — | — |
| Katalog & peminjaman | — | — | ✔ |
| Portofolio pribadi | — | — | ✔ |
| Transaksi peminjaman | ✔ | ✔ | — |
| Laporan + cetak | ✔ | ✔ | — |

Aturan bisnis yang dipertahankan: maksimal 5 peminjaman per hari, satu peminjaman aktif per buku per pengguna, stok berkurang/bertambah otomatis, masa pinjam 7 hari, dan cover maksimal 2 MB (JPG/PNG/WebP).

## Alur sistem (flowchart)

Kode Mermaid untuk alur **siswa/peminjam** dan **admin/petugas** tersedia sebagai file teks:

- [`docs/flowchart.md`](docs/flowchart.md) — versi Markdown (blok Mermaid, bisa langsung dirender)
- [`docs/flowchart-siswa.mmd`](docs/flowchart-siswa.mmd)
- [`docs/flowchart-admin.mmd`](docs/flowchart-admin.mmd)

Tempel isinya ke [Mermaid Live Editor](https://mermaid.live) atau blok ` ```mermaid ` di Markdown. Tidak ada halaman JavaScript tambahan untuk diagram ini.

## Struktur

- `app/` — halaman App Router (`login`, `register`, `dashboard`, `buku`, `pinjam`, `portofolio`, `transaksi`, `laporan`).
- `docs/flowchart-siswa.mmd` dan `docs/flowchart-admin.mmd` — kode Mermaid alur sistem.
- `lib/db.js` — connection pool `mysql2`.
- `lib/auth.js` — sesi cookie bertanda tangan HMAC + pemeriksaan role.
- `lib/google.js` — OAuth Google + verifikasi `id_token` (RS256, issuer, audience, `email_verified`).
- `lib/actions.js` — Server Actions (login, register oleh admin, CRUD buku, pinjam/kembali, portofolio).
- `app/api/auth/google/` — route awal OAuth dan callback-nya.
- `lib/queries.js` — query dan aturan transaksi peminjaman.
- `public/assets/covers/` — file cover buku.
- `app/theme.css` — tampilan (diadaptasi dari `assets/style.css` versi PHP).
