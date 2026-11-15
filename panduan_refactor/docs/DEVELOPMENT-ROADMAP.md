# Development Roadmap — Nexora Data

Roadmap ini mengurutkan pekerjaan berdasarkan dependensi. Ini bukan klaim status implementasi. OpenCode harus mengaudit repository dan menandai setiap item: `Done`, `Partial`, `Not Started`, atau `Blocked`.

## Status per 14 November 2026

| Phase | Status | Catatan |
|---|---|---|
| 0 — Repository audit | Done | Hasil audit ada di `docs/superpowers/specs/2026-11-13-foundation-refactor-design.md` |
| 1 — Fondasi | Done | Design tokens, shared UI, validasi zod, error handling, audit log |
| 2 — Database & kode servis | Done | Format `NXD-YYMM-XXX-YYYY`, counter periode, trigger atomik (migrasi 007) |
| 3 — Auth & role | Done | Owner/admin/teknisi, izin per modul, assignment teknisi, audit |
| 4 — Operasional tiket | Done | Penerimaan, diagnosa, sparepart, status, garansi, foto before-after |
| 5 — Tracking, QR, notifikasi | Done | Tracking publik, masking, rate limit shared-store, QR nota, WhatsApp |
| 6 - Booking & website publik | Done | Booking, konversi, cek status, cek garansi, galeri before-after, dan performance audit selesai |
| 7 — CMS, laporan, approval | Done | CMS hero/layanan/galeri (migrasi `018`) selesai; laporan, KPI, ekspor, dan approval tarif sudah lebih dulu |
| 8 — Quality gate | Partial | lint/tsc/unit test/build hijau; UAT manual, security matrix, dan backup rehearsal belum |

## Phase 0 — Repository audit

- [x] Audit framework, versi Node.js, package manager, dan scripts.
- [x] Audit struktur folder dan pola komponen.
- [x] Audit database schema dan migration.
- [x] Audit authentication/session dan RBAC yang sudah ada.
- [x] Audit halaman publik dan dashboard yang sudah ada.
- [x] Audit environment variable tanpa menampilkan nilainya.
- [x] Audit upload/storage, WhatsApp, QR, dan PDF/thermal.
- [x] Laporkan gap terhadap PRD tanpa mengubah kode.

**Output:** audit report, daftar gap, risiko, dan urutan implementasi.

## Phase 1 — Fondasi

- [x] Tetapkan keputusan stack berdasarkan audit.
- [x] Tetapkan domain model dan permission matrix.
- [x] Siapkan design tokens dan shared UI.
- [x] Siapkan validasi server dan error handling standar.
- [x] Siapkan logging dan audit event foundation.

## Phase 2 — Database dan kode servis

- [x] Finalisasi schema setelah audit.
- [x] Buat counter per periode `YYMM`.
- [x] Buat generator `NXD-YYMM-XXX-YYYY`.
- [x] Tambahkan unique constraints dan indeks.
- [x] Uji concurrent ticket creation.
- [x] Uji pergantian bulan dan tahun.
- [x] Uji token alphabet dan collision handling.
- [x] Uji format dan batas nomor urut.

**Acceptance:** tidak ada kode duplikat pada uji concurrency; periode baru dimulai dari 001; kode tersimpan atomik bersama tiket.

## Phase 3 — Authentication dan dashboard role

- [x] Login dan session.
- [x] Owner, Admin/Kasir, Teknisi.
- [x] Server-side authorization.
- [x] Manajemen akun staf oleh Owner.
- [x] Pembatasan akses berdasarkan role dan assignment.
- [x] Audit log aktivitas sensitif.

## Phase 4 — Operasional tiket servis

- [x] POS penerimaan unit.
- [x] Data pelanggan dan perangkat.
- [x] Kelengkapan unit dan keluhan.
- [x] Penugasan teknisi.
- [x] Diagnosa, estimasi, persetujuan biaya.
- [x] Komponen/sparepart dan biaya jasa.
- [x] Workflow status dan histori.
- [x] Foto before-after.
- [x] QC, selesai, penyerahan, dan garansi.

## Phase 5 — Tracking, QR, dan notifikasi

- [x] Halaman tracking SSR/dynamic.
- [x] Masking data pribadi.
- [x] Rate limiting shared-store: target awal 5 kegagalan/IP/menit.
- [x] QR Code pada nota.
- [x] URL tracking dari konfigurasi domain.
- [x] Template WhatsApp dan tautan tracking.
- [x] Pengujian kebocoran data dan brute-force.

## Phase 6 — Booking dan website publik

- [x] Landing page.
- [x] Katalog layanan dan tarif.
- [x] Form booking.
- [x] Manajemen booking.
- [x] Konversi booking ke tiket.
- [x] FAQ, Tentang Kami, garansi.
- [x] Galeri before-after dan ulasan.
- [x] SEO lokal dan LocalBusiness JSON-LD.
- [x] Performance audit (lihat `docs/runbooks/2026-11-15-perf-audit.md`).
- [ ] Uji responsif manual (masuk checklist Phase 8).

## Phase 7 — CMS, laporan, dan approval

- [x] CMS hero/konten/layanan/galeri.
- [x] Usulan dan approval perubahan tarif.
- [x] Dashboard Owner.
- [x] Omzet dan margin jasa vs sparepart.
- [x] KPI teknisi.
- [x] Laporan bulanan/tahunan.
- [x] Ekspor Excel/CSV/PDF khusus Owner.

## Phase 8 — Quality gate

- [x] ESLint.
- [x] TypeScript check.
- [x] Unit/integration/E2E test sesuai cakupan.
- [x] Build production.
- [ ] Security test dan RBAC matrix.
- [ ] Accessibility check.
- [ ] Mobile responsiveness.
- [ ] Backup/restore rehearsal.
- [ ] Manual UAT untuk Owner, Admin, Teknisi, pelanggan.

## Aturan prioritas

Selesaikan fondasi data, otorisasi, dan alur tiket sebelum dashboard analitik kompleks. Jangan mengimplementasikan semua phase sekaligus dalam satu prompt. Setiap phase harus menghasilkan perubahan kecil yang dapat diuji dan direview.
