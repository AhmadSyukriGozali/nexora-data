# Tarif layanan & persetujuan owner

Berlaku untuk `/admin/tarif` dan halaman publik `/tarif`.

## Alur

1. Admin membuka **Tarif**, mengubah baris atau menambah baris baru, lalu menyimpan. Perubahan masuk ke `rate_proposals` dengan status `menunggu`.
2. Owner membuka tab **Pengajuan** dan memilih **Setujui** atau **Tolak** (alasan opsional).
3. Persetujuan menjalankan `approve_rate_proposal(uuid)` dalam satu transaksi: nilai pengajuan diterapkan ke `service_rates`, status berubah menjadi `disetujui`, lalu cache publik diberi tag `rates` sehingga halaman `/tarif` diperbarui tanpa deploy.
4. Bila yang mengubah adalah owner, `submit_rate_change` membuat pengajuan dan langsung menerapkannya. Tidak ada langkah persetujuan kedua.

Semua aksi tercatat di `audit_logs`: `rate.propose`, `rate.apply`, `rate.reject`.

## Bentuk data

- `service_rates.kind = 'keluhan'` dipakai alat estimasi interaktif; `kind = 'tabel'` dipakai tabel ringkas per perangkat.
- Harga disimpan sebagai teks tampilan (`price_label`), mis. `Rp200 rb – Rp1,2 jt`. Sistem hanya memvalidasi panjang teks, bukan rentang angka.
  `shortcut:` validasi min/max bisa ditambahkan saat tarif perlu dihitung otomatis.
- Sel tabel yang tidak punya baris ditampilkan sebagai `—`.
- Tarif tidak dihapus, hanya dinonaktifkan (`is_active = false`), supaya riwayat pengajuan tetap terbaca.
- Satu tarif hanya boleh punya satu pengajuan `menunggu`. Pengajuan kedua ditolak dengan pesan "Sudah ada pengajuan menunggu untuk tarif ini."

## Batas & perilaku penting

- Halaman publik tetap statis. Data tarif dibaca lewat `getPublicRates()` yang memakai `"use cache"`, `cacheLife("hours")`, dan `cacheTag("rates")`.
- Bila tabel `service_rates` belum ada, kosong, atau database tidak bisa dihubungi, halaman publik memakai angka cadangan di `lib/content.ts`. Situs tidak blank.
- Persetujuan bersamaan oleh dua owner: yang kedua ditolak "Pengajuan ini sudah diproses."
- Owner mengubah tarif saat pengajuan admin masih menunggu: perubahan owner langsung berlaku, pengajuan lama tetap tampil dan bisa ditolak manual.
- `revalidateTag` mengandalkan cache store deployment. Bila aplikasi dijalankan di beberapa instance tanpa cache handler bersama, instance lain bisa menyajikan tarif lama sampai masa cache `hours` habis.

## Deploy

1. Jalankan `017_service_rates.sql`.
2. Deploy kode.
3. Owner membuka `/admin/tarif`, mengganti seed dengan tarif resmi.

Kalau kode naik sebelum migrasi: halaman admin Tarif menampilkan pesan gagal memuat, halaman publik tetap memakai tarif statis.

## Verifikasi manual

- Admin mengubah harga → status pengajuan `menunggu`, harga publik belum berubah.
- Owner menyetujui → harga publik berubah setelah refresh; audit log berisi `rate.apply`.
- Admin mencoba menyetujui lewat API → `403`.
- Dua pengajuan untuk tarif yang sama → yang kedua `409`.
- Nonaktifkan satu sel tabel → sel menjadi `—` di `/tarif`.
