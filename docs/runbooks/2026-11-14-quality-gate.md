# Runbook quality gate (2026-11-14)

Checklist Phase 8 roadmap. Bagian otomatis dijalankan di lokal; sisanya manual
karena butuh browser, akun Supabase, atau akun uji per role.

## 1. Otomatis

```bash
npm test          # vitest, logika murni
npx tsc --noEmit  # typecheck
npx eslint .      # lint
npm run build     # build produksi
```

Keempatnya harus bersih sebelum deploy. Tidak ada E2E otomatis: alur browser
diuji manual di bagian 2, 3, dan 6.

## 2. Aksesibilitas (manual, ~15 menit)

- Tab dari atas halaman: setiap tombol/tautan terlihat fokusnya (outline biru).
  Form cek status dan form kontak harus bisa dikirim dengan keyboard saja.
- Zoom browser 200% di beranda dan dashboard: tidak ada teks terpotong atau
  scroll horizontal.
- Status cek servis diumumkan pembaca layar: hasil/error muncul di area
  `aria-live="polite"` (`components/order-status-checker.tsx`).
- Placeholder bukan satu-satunya label: setiap input punya `<label>`.
- Kontras sudah dihitung dari token: `dim` di navy 7.76:1, `ink-soft` di paper
  6.96:1, putih di `electric` 5.12:1, `--bjork-text-faint` 4.77:1. Kalau token
  diubah, hitung ulang sebelum merge.
- Aktifkan "reduce motion" di OS: animasi masuk harus berhenti
  (`prefers-reduced-motion` di `app/globals.css`).

## 3. Mobile (manual)

Uji lebar 360 px, 390 px, dan 768 px pada: beranda, `/booking`,
`/cek-status`, `/tarif`, `/kontak`, `/admin/konten`, dan dashboard admin.

- Tidak ada scroll horizontal di halaman (kecuali tabel admin yang memang
  dibungkus `overflow-x-auto`, di situ geser di dalam tabel saja).
- Target sentuh minimal 44×44 px: tombol, tautan nav, tombol unggah foto.
- Menu header tetap bisa dibuka dan ditutup tanpa hover.
- Form cek status: keyboard angka muncul untuk input tiket bila `inputMode`
  diset; saat ini tiket memakai keyboard teks (huruf + angka), jadi pastikan
  huruf besar otomatis aktif.

## 4. RBAC matrix

Modul: `dashboard`, `orders`, `bookings`, `customers`, `devices`,
`invoices`, `rates`, `spareparts`, `warranties`, `testimonials`, `content`.
Modul `staf` hanya owner.

| Role | Preset | Catatan uji |
|---|---|---|
| Owner | penuh | Buka semua menu, termasuk Staf. Tidak ada baris izin yang bisa membatasi owner. |
| Admin | `operasional` | Semua modul kecuali Staf; tanpa `delete` (termasuk `content`). |
| Kasir | `kasir` | Invoice + pelanggan + booking `manage`; tidak bisa ubah order, tarif, atau konten. |
| Teknisi | `teknisi` | Hanya order yang ditugaskan; hanya `diagnosis`, `estimated_finish_at`, `status`; tanpa invoice/testimoni/tarif/konten/hapus. |

Cara uji per role (akun uji dibuat lewat `/admin/staf`):

1. Login, lalu buka menu yang tidak diizinkan lewat URL langsung: harus
   ditolak (`requireStaffPage`/`requireOwnerPage`), bukan tampil kosong.
2. Panggil API yang tidak diizinkan dengan `curl` memakai cookie sesi role itu:
   harus `401`/`403`, bukan `200`.
3. Teknisi A membuka order milik teknisi B: harus `404` (RLS + `canAccessOrder`).
4. Coba `DELETE` data sebagai role tanpa `delete`: harus `403`.
5. Setelah aksi sensitif (ubah status, hapus, reset password), baris baru harus
   muncul di `audit_logs`.
6. Modul baru: teknisi harus 403 pada semua `/api/admin/content/*` dan
   `/api/admin/rates/*`; admin operasional boleh `PATCH/POST` tapi 403 saat
   `DELETE /api/admin/content/*`; owner lolos semuanya. Aksi tersimpan harus
   muncul di `audit_logs` dengan awalan `content.` / `rate.`.

Endpoint publik tidak lewat proxy: `POST /api/public/service-status` dan
`POST /api/public/testimonials` sudah memakai rate limit berbasis DB.

## 5. Backup & restore rehearsal

Tidak dijalankan otomatis; butuh akses dashboard Supabase.

1. Catat waktu mulai dan jumlah baris tabel inti:
   `service_orders`, `customers`, `invoices`, `payments`, `spareparts`.
2. Backup: Supabase Dashboard → Database → Backups. Untuk project tanpa
   backup harian, unduh dump:
   `pg_dump "$DATABASE_URL" --no-owner --no-privileges -f nexora-YYYYMMDD.sql`
   (connection string dari Project Settings → Database; jangan simpan di repo).
3. Restore ke project uji (bukan produksi): buat project kosong, jalankan
   `psql "$DATABASE_URL_UJI" -f nexora-YYYYMMDD.sql`.
4. Verifikasi: jumlah baris tabel inti sama, `select public.next_ticket_number()`
   menghasilkan format `NXD-YYMM-XXX-YYYY`, login staf berhasil, satu order
   bisa dibuka di dashboard, dan `/cek-status` menemukan tiket yang sama.
5. Hapus project uji setelah selesai supaya tidak ada salinan data pelanggan.

## 6. UAT manual per role

- **Pelanggan**: buka `/`, `/layanan`, `/tarif`, `/cek-status`; ajukan booking dari
  `/booking`; lacak tiket lewat QR nota tanpa mengetik; cek garansi tiket yang
  sudah diserahkan; kirim testimoni; tautan WhatsApp terisi pesan.
- **Admin/kasir**: terima unit baru (tiket otomatis), cetak nota + QR, konversi
  booking menjadi order, buat invoice, catat pembayaran, kirim update status ke
  WhatsApp pelanggan.
- **Teknisi**: buka order yang ditugaskan, isi diagnosa + estimasi, unggah foto
  sebelum/sesudah, ubah status. Pastikan field lain tidak bisa diubah dan menu
  Konten/Tarif tidak muncul.
- **Owner**: buat akun staf baru, atur izin, reset password, cek dashboard,
  setujui usulan tarif, ubah hero/layanan/galeri di `/admin/konten`, lihat audit
  log, dan pastikan tidak bisa menonaktifkan owner terakhir.

## 7. Batasan yang diketahui

- Belum ada test integrasi/E2E otomatis (tidak ada Playwright). Semua alur
  browser diverifikasi manual lewat checklist di atas.
- Uji pergantian bulan pada generator tiket masih manual
  (`scripts/verify-ticket-concurrency.mjs` hanya menguji concurrency).
- Backup/restore hanya diuji ke project uji, bukan ke produksi.
