# Pemisahan Margin Jasa vs Sparepart Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Memisahkan omzet dan margin laba antara kategori jasa vs sparepart di modul laporan owner (`lib/admin/report.ts`, `lib/admin/report-data.ts`, dan `/admin/laporan`).

**Architecture:** Membaca `unit_price` dan `sparepart_id` dari `invoice_items`, mengelompokkan `serviceRevenue`, `serviceProfit`, `sparepartRevenue`, dan `sparepartProfit` per baris dan agregat bulanan, memperbarui ekspor CSV dan UI `StatStrip`.

**Tech Stack:** TypeScript, Next.js 16 App Router, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-15-report-service-vs-part-margin-design.md`

## Global Constraints

- Semua komentar dan UI dalam Bahasa Indonesia.
- Pertahankan penanganan `null` untuk data historis sebelum migrasi 016.
- Verifikasi wajib sebelum klaim selesai: `npm test` + `npx tsc --noEmit` + `npx eslint .` + `npm run build`.

---

### Task 1: TDD Logika Agregasi Jasa vs Sparepart (`lib/admin/report.ts` & `lib/admin/report.test.ts`)

**Files:**
- Modify: `lib/admin/report.ts`
- Modify: `lib/admin/report.test.ts`

- [ ] **Step 1: Update unit test di `lib/admin/report.test.ts`**
  Tambahkan pengujian pemisahan `serviceRevenue`, `sparepartRevenue`, `serviceProfit`, `sparepartProfit` pada `buildReportLines` dan verifikasi kolom baru pada `reportToCsv`.

- [ ] **Step 2: Jalankan test untuk memverifikasi kegagalan (RED)**
  Run: `npx vitest run lib/admin/report.test.ts`
  Expected: FAIL (field belum ada).

- [ ] **Step 3: Implementasi perubahan di `lib/admin/report.ts`**
  - Perbarui tipe `ReportInvoice` dan `ReportLine`.
  - Hitung pendapatan dan profit jasa vs sparepart di `buildReportLines`.
  - Tambahkan kolom breakdown di `reportToCsv`.

- [ ] **Step 4: Jalankan test untuk memverifikasi kelulusan (GREEN)**
  Run: `npx vitest run lib/admin/report.test.ts`
  Expected: PASS.

---

### Task 2: Integrasi ke Data Loader & UI Laporan (`lib/admin/report-data.ts` & `app/admin/(dashboard)/laporan/page.tsx`)

**Files:**
- Modify: `lib/admin/report-data.ts`
- Modify: `app/admin/(dashboard)/laporan/page.tsx`

- [ ] **Step 1: Perbarui query dan agregasi di `lib/admin/report-data.ts`**
  - Sertakan `unit_price` pada select `invoice_items`.
  - Agregasikan `serviceRevenue`, `serviceProfit`, `sparepartRevenue`, `sparepartProfit` di `loadMonthlyReport`.

- [ ] **Step 2: Perbarui UI `app/admin/(dashboard)/laporan/page.tsx`**
  - Tampilkan StatStrip berisi:
    1. Total Omzet & Laba Kotor Total.
    2. Jasa: Omzet Jasa & Margin Jasa (100%).
    3. Sparepart: Omzet Part & Laba Part (setelah dikurangi modal).
    4. Kas Masuk & Order Selesai.

- [ ] **Step 3: Verifikasi types & linter**
  Run: `npx tsc --noEmit; npx eslint lib/admin/report.ts lib/admin/report-data.ts app/admin/(dashboard)/laporan/page.tsx`
  Expected: Clean.

---

### Task 3: Roadmap Update & Full Verification

**Files:**
- Modify: `panduan_refactor/docs/DEVELOPMENT-ROADMAP.md`

- [ ] **Step 1: Tandai item di roadmap**
  Tandai `- [x] Dashboard Owner.` dan `- [x] Omzet dan margin jasa vs sparepart.`

- [ ] **Step 2: Jalankan full test suite dan build**
  Run: `npm test; npx tsc --noEmit; npx eslint .; npm run build`
  Expected: PASS.
