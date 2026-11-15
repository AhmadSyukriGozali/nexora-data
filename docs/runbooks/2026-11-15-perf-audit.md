# Audit performa situs publik (2026-11-15)

Baseline Phase 6. Pengukuran dari build produksi lokal (`npm run build` +
`next start`), bukan Lighthouse: mesin ini tidak punya browser headless, jadi
angka LCP/CLS/INP nyata tetap tugas manual (bagian 5).

## 1. Cara mengukur

- JS per rute dihitung dari `<script src>` di HTML yang benar-benar dikirim
  `next start`, lalu tiap berkas di-gzip level 9.
- `npm run build` (Turbopack) tidak mencetak tabel ukuran dan tidak menulis
  `.next/app-build-manifest.json`, jadi ukuran harus diambil dari HTML terkirim.
- Rute publik memakai welcome gate: ambil HTML dengan UA bot (`Googlebot`) agar
  dapat 200, bukan 307 ke `/selamat-datang`.

## 2. Angka JS (gzip, seluruh skrip rute)

| Rute | Sebelum | Sesudah |
|---|---|---|
| `/` | 196 KB | 196 KB |
| `/layanan` | 187 KB | 187 KB |
| `/booking` | 189 KB | 189 KB |
| `/cek-status` | 192 KB | 192 KB |
| `/kontak` | 188 KB | 188 KB |
| `/faq` | 191 KB | 191 KB |
| `/tentang` | 187 KB | 187 KB |
| `/tarif` | **235 KB** | **191 KB** |

HTML gzip 9–13 KB per rute. Chunk terbesar yang dipakai semua rute adalah
runtime React/Next (`3iz8_hoapa1o_.js` 70 KB, `1ucjx047ok3lw.js` 43 KB,
`0cz1d0mv5g_q7.js` 39 KB) — bukan kode aplikasi, tidak bisa dipangkas dari sini.

## 3. Perbaikan yang diterapkan

### 3.1 Logo header tidak lagi `priority`

`components/site-header.tsx` memasang `priority` pada logo desktop **dan** logo
mobile. Keduanya ada di DOM (satu disembunyikan CSS), jadi halaman beranda
mengirim tiga preload gambar: hero + dua logo. Hero adalah elemen LCP.

Hasil terukur di HTML `/`: preload gambar **3 → 1** (hanya foto hero).
Logo tetap memakai `<Image>` biasa, tetap muncul di layar pertama.

### 3.2 `motion` keluar dari rute `/tarif`

`components/estimate.tsx` memakai `motion/react` (`layoutId` untuk pil aktif dan
`AnimatePresence` untuk hasil). Itu satu-satunya konsumen `motion` di rute
publik, dan harganya 46 KB gzip — seperlima JS `/tarif`.

Diganti CSS: pil aktif jadi `<span>` biasa, hasil berganti diberi kelas
`.estimate-swap` (`@keyframes estimate-swap-in` di `app/globals.css`, 300 ms,
`animation: none` saat `prefers-reduced-motion: reduce`). Perilaku dan
`aria-live="polite"` tidak berubah.

Hasil: `/tarif` 235 → 191 KB gzip, chunk motion hilang dari daftar skrip.

## 4. Diperiksa, tidak diubah

- **Hero**: `priority` + `sizes="(min-width: 1024px) 46vw, 100vw"` di dalam
  `aspect-[4/3]` → tidak ada CLS, preload tepat satu.
- **Galeri before–after**: `fill` + `sizes` + `aspect-[16/10]`; slider hanya
  menggeser `clip-path`, tidak mengubah layout.
- **Foto Supabase**: `images.remotePatterns` dibatasi ke bucket `gallery`
  (butuh `NEXT_PUBLIC_SUPABASE_URL` saat build).
- **Font**: `next/font/local`, `display: "swap"`, dua berkas woff2. Tidak ada
  `<link rel="preload" as="font">` di HTML; teks memakai fallback sampai font
  siap. Belum terbukti menambah LCP, jadi tidak diubah.
- **Cache**: `getSiteContent` (`site-content`) dan `getPublicRates` (`rates`)
  memakai `"use cache"` + `cacheLife("hours")` + `cacheTag`, dan tiap simpan di
  dashboard memanggil `revalidateTag`.
- **N+1**: `lib/admin/report-data.ts`, `lib/rates-data.ts`, dan
  `app/admin/(dashboard)/page.tsx` memakai satu `Promise.all` lalu agregasi di
  memori. Tidak ada query per baris.
- **`Reveal`**: hanya menambah kelas lewat `IntersectionObserver`; gerakan ada di
  CSS dan sudah dimatikan saat reduced motion.

## 5. Sisa pekerjaan manual

1. Lighthouse mobile + desktop (mode navigasi, throttling "Slow 4G") untuk `/`,
   `/layanan`, `/tarif`, `/booking`, `/cek-status` terhadap deploy nyata.
   Target: LCP < 2,5 s, CLS < 0,1, INP < 200 ms.
2. Kalau LCP beranda masih > 2,5 s: cek ukuran `public/images/hero-devices.jpg`
   (target ≤ 200 KB) dan pertimbangkan AVIF.
3. Ukur INP `/tarif` setelah interaksi pilih perangkat/keluhan di ponsel kelas
   menengah — animasi CSS menggantikan spring, jadi tidak ada lagi kerja JS
   per frame.

## 6. Temuan bersih-bersih (tidak dikerjakan di sini)

`components/home/capabilities.tsx` dan `components/home/estimate-section.tsx`
tidak diimpor halaman mana pun (sisa layout lama, keduanya masih
mengimpor `motion/react`). Tidak ikut ter-bundle karena tak pernah diimpor, jadi
tidak memengaruhi angka di atas. Hapus saat menyentuh komponen beranda.

## 7. Rollback

Perubahan hanya di `components/site-header.tsx`, `components/estimate.tsx`, dan
`app/globals.css`; kembalikan commit audit ini. Tidak ada perubahan skema atau
env.
