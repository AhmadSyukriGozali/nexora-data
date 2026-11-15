# Public Before-After Gallery (FE-05) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun galeri interaktif perbandingan servis before-after di halaman publik Nexora Data untuk membuktikan kualitas pengerjaan dan menyelesaikan item FE-05 pada Phase 6 roadmap.

**Architecture:** Model data kurasi terstruktur di `lib/gallery.ts` dengan kasus servis nyata (HP, Laptop, PC, Printer); komponen interaktif client di `components/home/before-after-gallery.tsx` dengan slider perbandingan visual (CSS clip-path), tombol toggle aksesibel, dan filter kategori; diintegrasikan langsung ke `app/page.tsx`.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-15-public-before-after-gallery-design.md`

## Global Constraints

- Semua komentar kode dan teks UI dalam Bahasa Indonesia.
- Menggunakan zero external dependencies baru (hanya React state murni dan Tailwind CSS v4).
- Kepatuhan aksesibilitas: keyboard navigation (Enter/Space toggle, tombol slider dengan `aria-valuenow`, `aria-label`).
- Verifikasi wajib sebelum klaim selesai: `npm test` + `npx tsc --noEmit` + `npx eslint .` + `npm run build`.

## Review Focus

1. Touch/drag handling: Gerakan drag slider pada perangkat mobile tidak boleh bentrok dengan scroll vertikal halaman.
2. Image aspect ratio: Gambar sebelum dan sesudah harus memiliki dimensi proporsional yang sama agar perbandingan presisi.
3. Empty category fallback: Jika filter kategori dipilih dan tidak ada data, tampilkan state penjelas yang ramah.
4. Keyboard accessibility: Pengguna pembaca layar atau navigasi keyboard dapat beralih antara "Sebelum" dan "Sesudah" tanpa perlu drag mouse.
5. Server/Client boundary: Komponen halaman `app/page.tsx` tetap server component; interaktivitas slider diisolasi dalam client component `'use client'`.

---

### Task 1: Data Model & Kurasi Kasus Servis (`lib/gallery.ts` & `lib/gallery.test.ts`)

**Files:**
- Create: `lib/gallery.ts`
- Test: `lib/gallery.test.ts`

**Interfaces:**
- Produces:
  - `type DeviceCategory = 'all' | 'laptop' | 'hp' | 'pc' | 'printer'`
  - `type BeforeAfterItem = { id: string; title: string; device: 'laptop' | 'hp' | 'pc' | 'printer'; deviceModel: string; complaint: string; solution: string; duration: string; before: { src: string; alt: string; label: string }; after: { src: string; alt: string; label: string } }`
  - `const galleryItems: BeforeAfterItem[]`
  - `function filterGalleryItems(items: BeforeAfterItem[], category: DeviceCategory): BeforeAfterItem[]`

- [ ] **Step 1: Write the failing unit test in `lib/gallery.test.ts`**
  Memverifikasi data galeri memiliki minimal 4 item mencakup semua kategori perangkat, format gambar valid, dan filter kategori berfungsi dengan benar.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run lib/gallery.test.ts`
  Expected: FAIL (module `lib/gallery` tidak ditemukan).

- [ ] **Step 3: Implement `lib/gallery.ts`**
  Mendefinisikan tipe dan kurasi minimal 4 kasus servis riil (Layar HP retak, Engsel & pembersihan pasta laptop, Debu/korosi motherboard PC, Paper jam printer) menggunakan foto teroptimasi yang tersedia di `public/images/`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run lib/gallery.test.ts`
  Expected: PASS (semua test lolos).

- [ ] **Step 5: Verify types and linting**
  Run: `npx tsc --noEmit && npx eslint lib/gallery.ts lib/gallery.test.ts`
  Expected: Clean (0 error).

---

### Task 2: Interactive Before-After Comparison Component (`components/home/before-after-gallery.tsx`)

**Files:**
- Create: `components/home/before-after-gallery.tsx`

**Interfaces:**
- Consumes:
  - `galleryItems`, `filterGalleryItems`, `DeviceCategory`, `BeforeAfterItem` from `lib/gallery.ts`
  - `tokens` & classes dari Tailwind v4 / design system Nexora Data.
- Produces:
  - `export function BeforeAfterGallery(): JSX.Element`

- [ ] **Step 1: Buat komponen client `BeforeAfterGallery`**
  - Directive `'use client'`.
  - State: `activeCategory` (filter kategori), `sliderPosition` (0-100%), `viewMode` ('slider' | 'before' | 'after').
  - Kontrol drag slider menggunakan `onPointerMove`/`onTouchMove` dengan pembatas `0` hingga `100%`.
  - Layer before-after memakai `clipPath: inset(0 calc(100% - ${sliderPosition}%) 0 0)` untuk transisi mulus tanpa jeda rendering.
  - Sediakan tombol toggle cepat "Sebelum" / "Sesudah" untuk navigasi touch/keyboard satu ketukan.
  - Kartu detail menampilkan: Label perangkat, Judul masalah, Durasi pengerjaan, dan Garansi.

- [ ] **Step 2: Verifikasi interaktivitas dan aksesibilitas**
  - Pastikan tombol filter memiliki `aria-pressed` dan slider memiliki `role="slider"` dengan atribut `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`.

- [ ] **Step 3: Jalankan typecheck & linter**
  Run: `npx tsc --noEmit && npx eslint components/home/before-after-gallery.tsx`
  Expected: Clean.

---

### Task 3: Integrasi ke Beranda (`app/page.tsx`) & Roadmap Update

**Files:**
- Modify: `app/page.tsx`
- Modify: `panduan_refactor/docs/DEVELOPMENT-ROADMAP.md`

**Interfaces:**
- Consumes:
  - `BeforeAfterGallery` from `components/home/before-after-gallery.tsx`

- [ ] **Step 1: Pasang `BeforeAfterGallery` di `app/page.tsx`**
  Letakkan komponen di antara `ServicesGrid` dan `WhyChoose`.

- [ ] **Step 2: Jalankan full test suite dan build**
  Run: `npm test && npx tsc --noEmit && npx eslint . && npm run build`
  Expected: Semua lolos tanpa error.

- [ ] **Step 3: Perbarui status di `panduan_refactor/docs/DEVELOPMENT-ROADMAP.md`**
  Tandai `- [x] Galeri before-after dan ulasan.` pada Phase 6.

- [ ] **Step 4: Verifikasi akhir**
  Pastikan seluruh gate verifikasi terpenuhi.
