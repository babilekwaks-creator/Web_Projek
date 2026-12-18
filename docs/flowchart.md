# Flowchart Alur Sistem

Kode Mermaid di bawah bisa langsung ditempel ke [Mermaid Live Editor](https://mermaid.live), atau dibuka sebagai file `.mmd`:

- [`flowchart-siswa.mmd`](flowchart-siswa.mmd) — siswa/peminjam
- [`flowchart-admin.mmd`](flowchart-admin.mmd) — admin/petugas

## 1. Siswa (Peminjam)

```mermaid
flowchart TD
    A([Mulai]) --> B[Buka aplikasi]
    B --> C{Sudah punya akun?}
    C -->|Belum| D[Daftar dengan akun Google]
    D --> E{Email terverifikasi?}
    E -->|Belum: tampilkan pesan| G[Masuk]
    E -->|Sudah| G
    C -->|Sudah| G
    G --> H{Login berhasil?}
    H -->|Tidak: tampilkan pesan| G
    H -->|Ya| I[Dashboard peminjam]
    I --> J[Jelajahi katalog & baca sinopsis]
    J --> K{Stok ada & belum dipinjam?}
    K -->|Tidak: tombol nonaktif| J
    K -->|Ya| L[Pinjam buku]
    L --> M{Lolos aturan peminjaman?}
    M -->|Tidak: tampilkan pesan| J
    M -->|Ya| N[Simpan transaksi, stok berkurang, jatuh tempo 7 hari]
    N --> O{Simpan ke portofolio?}
    O -->|Ya| P[Tambahkan ke koleksi pribadi]
    O -->|Tidak| Q[Kembalikan buku]
    P --> Q
    Q --> R[Stok bertambah]
    R --> S([Selesai / logout])
```

## 2. Admin / Petugas (Pengurus)

```mermaid
flowchart TD
    A([Mulai]) --> B[Login admin / petugas]
    B --> C{Kredensial valid?}
    C -->|Tidak: tampilkan pesan| B
    C -->|Ya| D[Dashboard pengurus]
    D --> E{Pilih menu}
    E -->|Data buku| F[Kelola data buku]
    F --> G[Isi form buku]
    G --> H{Input & cover valid?}
    H -->|Tidak: tampilkan error| G
    H -->|Ya| I[Simpan buku + kategori]
    I --> J[Tabel diperbarui]
    J -->|kembali| E
    E -->|Stok / hapus| K[Ubah stok cepat / hapus buku]
    K -->|kembali| E
    E -->|Pengguna| L[Tambah pengguna & pilih role]
    L -->|kembali| E
    E -->|Transaksi| M[Pantau transaksi]
    M --> N[Saring laporan]
    N --> O[Cetak laporan]
    O -->|kembali| E
    E -->|Keluar| P([Logout / selesai])
```
