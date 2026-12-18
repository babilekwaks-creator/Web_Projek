# Konfigurasi Login & Verifikasi Email dengan Google

Aplikasi memakai **Google OAuth 2.0 (OpenID Connect)**. Email pengguna baru dianggap sah hanya jika
Google menyatakan `email_verified: true`, jadi alamat email tidak bisa dikarang.

## 1. Buat project di Google Cloud Console

1. Buka <https://console.cloud.google.com/> dan masuk dengan akun Google asli.
2. Buat project baru (misalnya `Perpustakaan Digital`).
3. Buka **APIs & Services → OAuth consent screen**:
   - User type: **External**, lalu **Create**.
   - Isi nama aplikasi, email dukungan, dan email developer.
   - **Scopes**: tambahkan `openid`, `email`, `profile`.
   - **Test users**: tambahkan akun Gmail yang akan dipakai untuk mencoba.
   - Simpan. Selama status masih *Testing*, hanya test user yang bisa masuk.
4. Buka **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**.
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/google/callback`
   - Simpan, lalu salin **Client ID** dan **Client secret**.

> Jika aplikasi diakses lewat IP LAN (mis. `http://192.168.0.173:3000`), tambahkan origin dan
> redirect URI dengan alamat tersebut, lalu set `GOOGLE_REDIRECT_URI` sesuai alamat itu.

## 2. Isi kredensial

Buat file `.env.local` di root project (boleh menyalin `.env.example`):

```env
GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

`GOOGLE_REDIRECT_URI` opsional; jika kosong, aplikasi memakai alamat request saat ini.
Restart `npm run dev` setelah mengubah env.

## 3. Coba

1. Buka <http://localhost:3000/login> → tombol **Masuk dengan Google**.
2. Atau <http://localhost:3000/register> → **Daftar dengan Google**.
3. Pilih akun Google. Jika muncul peringatan "Google hasn't verified this app", klik
   **Advanced → Go to … (unsafe)** saat masih mode Testing.
4. Pengguna baru otomatis dibuat dengan role **Peminjam** dan email bertanda terverifikasi.
   Akun lama yang emailnya sama akan ditautkan otomatis pada login Google pertamanya.
5. Akun admin/petugas/demo tetap bisa masuk memakai username + password seperti biasa.

## Catatan produksi

- Publikasikan OAuth consent screen (atau gunakan Internal bila memakai Google Workspace).
- Gunakan HTTPS dan daftarkan redirect URI domain asli.
- Isi `SESSION_SECRET` dengan string acak panjang.
- Halaman login hanya menampilkan tombol Google; pendaftaran manual oleh publik dinonaktifkan.
  Admin tetap bisa menambah akun petugas/peminjam lewat menu **Pengguna**.
