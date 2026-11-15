# Desain: Pemisahan Omzet & Margin Jasa vs Sparepart di Laporan

Tanggal: 2026-11-15
Status: disetujui

## Tujuan

Memisahkan metrik pendapatan (omzet) dan keuntungan kotor (margin) antara **Jasa Servis** (labor) dan **Sparepart** (suku cadang) pada laporan keuangan bulanan khusus Owner (`/admin/laporan`), guna memenuhi kebutuhan PRD BE-01 dan checklist Phase 7 roadmap.

## Aturan Bisnis

1. **Klasifikasi Item Invoice**:
   - Item dengan `sparepart_id === null`: dikategorikan sebagai **Jasa**.
     - Modal (`unit_cost`) = 0 (karena tenaga/keahlian teknisi).
     - Margin Jasa = 100% dari omzet item jasa.
   - Item dengan `sparepart_id !== null`: dikategorikan sebagai **Sparepart**.
     - Modal (`unit_cost`) = nilai snapshot saat item dibuat.
     - Margin Sparepart = Omzet item sparepart dikurangi modal item sparepart.
     - Jika ada item sparepart dengan `unit_cost === null` (data warisan sebelum migrasi 016), laba sparepart ditandai `null` (uncosted).

2. **Agregasi Bulanan**:
   - `serviceRevenue`: Total omzet jasa.
   - `serviceProfit`: Total laba kotor jasa (sama dengan omzet jasa).
   - `sparepartRevenue`: Total omzet sparepart.
   - `sparepartProfit`: Total laba kotor sparepart (hanya dari item dengan modal tercatat).
   - `cogs`: Total modal sparepart.

3. **Tampilan UI (`/admin/laporan`)**:
   - `StatStrip` utama memuat kartu breakdown:
     - **Omzet & Laba Jasa**: Menunjukkan porsi pemasukan dari jasa teknisi (margin 100%).
     - **Omzet & Laba Sparepart**: Menunjukkan omzet suku cadang & laba bersih di atas modal toko.
   - Kolom tabel & CSV:
     - Header CSV: `Nomor invoice,Tanggal,Tiket,Pelanggan,Teknisi,Omzet,Modal,Laba kotor,Omzet Jasa,Omzet Sparepart,Laba Jasa,Laba Sparepart,Status`.

## File yang Disentuh

- `lib/admin/report.ts`: Tipe `ReportInvoice`, `ReportLine`, fungsi `buildReportLines`, dan `reportToCsv`.
- `lib/admin/report-data.ts`: Penambahan field `unit_price` pada query `invoice_items` dan agregasi breakdown jasa vs sparepart.
- `lib/admin/report.test.ts`: Pengujian unit breakdown jasa vs sparepart dan integritas CSV.
- `app/admin/(dashboard)/laporan/page.tsx`: Penambahan kartu statistik breakdown jasa vs sparepart di UI Owner.
- `panduan_refactor/docs/DEVELOPMENT-ROADMAP.md`: Menandai `[x] Omzet dan margin jasa vs sparepart` dan `[x] Dashboard Owner`.
