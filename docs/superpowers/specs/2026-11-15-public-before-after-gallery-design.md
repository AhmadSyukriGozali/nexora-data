# Desain: Galeri Before-After Publik (FE-05)

Tanggal: 2026-11-15
Status: diusulkan (menunggu persetujuan)

## Tujuan

Menampilkan bukti nyata hasil perbaikan unit servis (sebelum dan sesudah) pada halaman publik Nexora Data untuk membangun kepercayaan calon pelanggan dan melengkapi milestone Phase 6 (PRD item FE-05).

## Pendekatan Terpilih: Opsi 3 (Hybrid)

Showcase kurasi bawaan yang siap pakai di produksi, dipadukan dengan komponen slider interaktif perbandingan visual sebelum vs sesudah, dengan antarmuka yang siap menerima data dinamis bila database sudah memiliki foto terkurasi.

## Spesifikasi & Desain

1. **Model Data (`lib/gallery.ts`)**:
   - Struktur item:
     - `id`: identifier unik kasus
     - `title`: judul perbaikan (contoh: "Penggantian LCD & Touchscreen Retak")
     - `device`: jenis perangkat (`hp` | `laptop` | `pc` | `printer`)
     - `deviceModel`: tipe unit (contoh: "Asus ZenBook 14")
     - `complaint`: keluhan awal saat masuk
     - `solution`: tindakan perbaikan teknisi
     - `before`: { src, alt, label }
     - `after`: { src, alt, label }
     - `duration`: lama pengerjaan (contoh: "2 jam")

2. **Komponen Interaktif (`components/home/before-after-gallery.tsx`)**:
   - **Slider Perbandingan Visual**: Garis pembagi tengah yang dapat digeser (drag pada desktop, swipe/touch pada mobile) untuk memperlihatkan transisi sebelum dan sesudah secara real-time.
   - **Mode Fallback Toggle**: Tombol cepat "Sebelum" / "Sesudah" untuk kemudahan navigasi perangkat sentuh dan aksesibilitas keyboard (WCAG compliance).
   - **Filter Kategori**: Tab filter instan per jenis perangkat (Semua, Laptop, HP, PC, Printer).
   - **Badge Trust**: Informasi durasi pengerjaan dan garansi pada tiap kartu.

3. **Integrasi Halaman (`app/page.tsx`)**:
   - Diposisikan secara strategis di Beranda antara layanan dan bukti keunggulan (`WhyChoose`), memberikan jembatan bukti visual sebelum ajakan booking (`CallToAction`).

4. **Desain Visual & Aksesibilitas**:
   - Mengikuti tone Nexora Data: Deep Navy (`#0A192F`), Slate/Paper, Electric Blue aksen.
   - Tanpa ketergantungan library pihak ketiga baru (menggunakan CSS native clip-path / Tailwind dan React state murni).
   - Kontras teks memenuhi standar AA, atribut ARIA untuk slider dan tombol toggle.

## File yang Disentuh / Dibuat

- `lib/gallery.ts`: Type definisi dan data kurasi kasus perbaikan.
- `lib/gallery.test.ts`: Unit test validasi struktur dan kelengkapan data galeri.
- `components/home/before-after-gallery.tsx`: Komponen client interactive slider & tab filter.
- `app/page.tsx`: Integrasi komponen ke beranda.
- `panduan_refactor/docs/DEVELOPMENT-ROADMAP.md`: Pembaruan status FE-05.

## Bukan Bagian dari Ini

- Upload foto publik dari anonim/pengunjung.
- Pengubahan permission storage bucket admin yang privat.
