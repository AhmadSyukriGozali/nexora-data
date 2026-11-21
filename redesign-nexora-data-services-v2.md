# Panduan Eksekusi Redesign & Motion Per Halaman (OpenCode CLI) — Nexora Data

Dokumen ini dirancang khusus untuk digunakan pada **OpenCode CLI** agar agen AI secara otomatis mencari, memuat (*load*), dan menerapkan *skills* yang relevan (seperti *frontend design*, *UI/UX*, *Tailwind CSS*, atau *motion*) sebelum mengubah kode.

---

## Langkah Persiapan: Buat File `AGENTS.md` di Root Proyek
Sebelum menjalankan prompt tahapan di bawah, buat file bernama **`AGENTS.md`** di folder utama (*root*) proyek **Nexora Data** Anda dan salin isi berikut:

```markdown
# Project Rules & Skill Usage — Nexora Data

## 1. Mandatory Skill Discovery & Execution
Sebelum mulai menulis, mengubah, atau menghapus kode apa pun:
- Periksa seluruh daftar `skills` yang tersedia di lingkungan OpenCode saat ini.
- Muat dan terapkan semua *skill* yang relevan dengan tugas desain ulang frontend, arsitektur UI/UX, styling Tailwind CSS, komponen React/Next.js, dan web motion/animation.
- Patuhi seluruh standar dan best-practice dari *skill* yang diaktifkan.

## 2. Brand Identity & Color System (Dark Tech Metallic)
Seluruh tampilan wajib menyatu dengan logo Nexora Data (futuristic metallic chrome & royal blue):
- **Background Utama (`Obsidian Black`):** `#090B10`
- **Background Kartu (`Carbon Slate`):** `#121722`
- **Primary Brand (`Nexora Royal Blue`):** `#1D56C9`
- **Primary Hover / Glow (`Electric Blue`):** `#3B82F6`
- **Secondary / Metallic Border (`Chrome Silver`):** `#CBD5E1` (gunakan opacity `15%–25%` untuk garis tepi kartu)
- **Teks Utama (`Pure White`):** `#F8FAFC`
- **Teks Sekunder (`Metallic Gray`):** `#94A3B8`
- **Status / WhatsApp (`Emerald Signal`):** `#10B981`

## 3. Aturan Teknis & Keamanan Kode
- Pertahankan seluruh logika bisnis, *data fetching*, *routing*, *state*, dan tautan WhatsApp yang sudah berjalan.
- Gunakan durasi animasi singkat (`200ms–400ms`) dengan kurva `ease-out` dan wajib mendukung `prefers-reduced-motion`.
```

---

## Cara Penggunaan di OpenCode CLI
1. Jalankan `opencode` di terminal pada folder proyek Anda.
2. Tekan tombol **`Tab`** untuk masuk ke **Plan Mode** agar OpenCode memuat *skill* dan menyusun rencana perubahan tanpa langsung mengacak-acak kode.
3. Tempel (*paste*) **Tahap 1**, tinjau rencana dan *skill* yang dipilih OpenCode, lalu tekan **`Tab`** lagi ke **Build Mode** untuk mengeksekusi.
4. Setelah satu tahap selesai dan terverifikasi, jalankan perintah **`/new`** untuk memulai sesi bersih sebelum lanjut ke tahap berikutnya.

---

## Tahap 1: Fondasi Global Theme, Font, Navbar & Footer

Salin dan tempel prompt berikut ke OpenCode CLI:

```text
Sebelum mengeksekusi perubahan kode:
1. Cek semua daftar skill yang kamu miliki saat ini.
2. Aktifkan dan terapkan skill yang relevan untuk tugas UI/UX design system, Tailwind CSS, tipografi, dan komponen layout modern.
3. Sebutkan skill apa saja yang kamu aktifkan beserta rencana kerjamu sebelum mengedit file.

TUGAS TAHAP 1 (GLOBAL THEME & LAYOUT):
Terapkan sistem desain "Dark Tech Metallic" sesuai file AGENTS.md pada konfigurasi global proyek Nexora Data:
1. Konfigurasi warna global & CSS variables (Obsidian Black #090B10, Carbon Slate #121722, Nexora Royal Blue #1D56C9, Electric Blue #3B82F6, Chrome Silver #CBD5E1, Emerald Signal #10B981).
2. Atur font Google: Space Grotesk (untuk Heading), Plus Jakarta Sans (untuk Body text), dan JetBrains Mono (untuk nomor resi, kode garansi, dan harga).
3. Redesign komponen Navbar agar menggunakan efek glassmorphism gelap (bg-[#090B10]/80 backdrop-blur-md) dengan garis bawah tipis metalik, serta pastikan logo Nexora Data menyatu mulus tanpa kotak latar yang kontras.
4. Redesign komponen Footer agar selaras dengan tema gelap metalik, mempertahankan seluruh informasi alamat Pulo Gebang, jam operasional, kontak WhatsApp, dan kredit foto.
5. Jangan ubah isi atau logika halaman internal dulu, fokus pada fondasi tema, Navbar, dan Footer.
```

---

## Tahap 2: Redesign & Motion Halaman Utama (Beranda)

Jalankan `/new` di OpenCode CLI, lalu salin dan tempel prompt berikut:

```text
Sebelum mengeksekusi perubahan kode:
1. Cek semua daftar skill yang kamu miliki saat ini.
2. Aktifkan dan terapkan skill yang relevan untuk tugas landing page UI/UX design dan motion animation (Framer Motion / CSS animations).
3. Sebutkan skill apa saja yang kamu aktifkan beserta rencana kerjamu sebelum mengedit file.

TUGAS TAHAP 2 (HALAMAN BERANDA / HERO):
Desain ulang halaman utama (Beranda) Nexora Data menggunakan tema Dark Tech Metallic dan terapkan motion berikut:
1. Staggered Text Reveal: Teks judul utama dan subjudul layanan ("Servis HP, laptop, PC, dan printer di Pulo Gebang...") muncul bertahap dari bawah ke atas (fade-up, durasi 350ms, jeda 100ms antar elemen).
2. Floating WhatsApp Pulse: Tambahkan efek denyutan halus (pulse ring berwarna Emerald #10B981) di sekitar tombol utama Chat WhatsApp agar menonjol sebagai tombol bantuan cepat.
3. Subtle Image Parallax & Metallic Frame: Bungkus foto ilustrasi perangkat keras dalam bingkai sudut membulat dengan border Chrome Silver tipis dan efek parallax halus saat di-scroll.
4. Quick Navigation Cards: Jika ada ringkasan menu/keunggulan di beranda, berikan efek hover terangkat (-translate-y-1) dengan kilauan border biru (#3B82F6).
5. Pastikan seluruh link navigasi dan tombol WhatsApp tetap berfungsi persis seperti sebelumnya.
```

---

## Tahap 3: Redesign & Motion Halaman Layanan & Tarif

Jalankan `/new` di OpenCode CLI, lalu salin dan tempel prompt berikut:

```text
Sebelum mengeksekusi perubahan kode:
1. Cek semua daftar skill yang kamu miliki saat ini.
2. Aktifkan dan terapkan skill yang relevan untuk tugas interactive UI components, tabel/kartu harga, dan micro-interactions.
3. Sebutkan skill apa saja yang kamu aktifkan beserta rencana kerjamu sebelum mengedit file.

TUGAS TAHAP 3 (HALAMAN LAYANAN & TARIF):
Desain ulang halaman Layanan dan halaman Tarif menggunakan tema Dark Tech Metallic dengan motion berikut:
1. Interactive Category Tabs: Jika terdapat filter/tab kategori perangkat (HP, Laptop, PC, Printer), tambahkan indikator latar atau garis bawah biru menyala yang bergeser mulus (shared layout animation) saat tab diklik.
2. Metallic Border Sweep Hover: Pada setiap kartu jenis layanan/kerusakan, berikan efek kartu terangkat sedikit saat di-hover disertai kilauan border gradasi silver ke biru (#CBD5E1 ke #3B82F6).
3. Monospace Price Styling & Counter: Tampilkan seluruh nominal estimasi tarif menggunakan font JetBrains Mono dengan animasi transisi angka yang halus saat kategori atau filter berubah.
4. Pertahankan seluruh data layanan, estimasi harga, dan catatan konfirmasi diagnosa secara utuh.
```

---

## Tahap 4: Redesign & Motion Halaman Cek Status Servis & Cek Garansi

Jalankan `/new` di OpenCode CLI, lalu salin dan tempel prompt berikut:

```text
Sebelum mengeksekusi perubahan kode:
1. Cek semua daftar skill yang kamu miliki saat ini.
2. Aktifkan dan terapkan skill yang relevan untuk tugas data status UI, progress stepper, dan loading states.
3. Sebutkan skill apa saja yang kamu aktifkan beserta rencana kerjamu sebelum mengedit file.

TUGAS TAHAP 4 (CEK STATUS SERVIS & CEK GARANSI):
Desain ulang halaman Cek Status Servis dan halaman Cek Garansi menggunakan tema Dark Tech Metallic dengan motion fungsional berikut:
1. Blue Laser Stepper Progress: Pada tampilan hasil pelacakan servis, buat visualisasi timeline tahapan (Diagnosa -> Konfirmasi Harga -> Pengerjaan -> Selesai) dengan garis penghubung biru menyala (#1D56C9 ke #3B82F6) yang terisi secara bertahap.
2. Active Status Pulse: Tambahkan indikator titik berkedip lembut (pulse) pada status perbaikan yang sedang aktif berjalan saat ini, serta badge hijau Emerald (#10B981) untuk status Selesai / Garansi Aktif.
3. Skeleton Shimmer Loading: Ganti tampilan loading standar saat mencari nomor resi atau kode garansi dengan animasi skeleton shimmer bernuansa gelap metalik.
4. Monospace Code Display: Gunakan font JetBrains Mono untuk input dan tampilan nomor resi maupun kode garansi.
5. Jangan mengubah logika pencarian, validasi form, atau integrasi backend/API yang sudah ada.
```

---

## Tahap 5: Redesign & Motion Halaman Booking, Kirim Testimoni & Kontak

Jalankan `/new` di OpenCode CLI, lalu salin dan tempel prompt berikut:

```text
Sebelum mengeksekusi perubahan kode:
1. Cek semua daftar skill yang kamu miliki saat ini.
2. Aktifkan dan terapkan skill yang relevan untuk tugas form UX design, validasi interaktif, dan feedback animations.
3. Sebutkan skill apa saja yang kamu aktifkan beserta rencana kerjamu sebelum mengedit file.

TUGAS TAHAP 5 (BOOKING, KIRIM TESTIMONI & KONTAK):
Desain ulang halaman Booking, Kirim Testimoni, dan Kontak menggunakan tema Dark Tech Metallic dengan motion berikut:
1. Input Focus Glow: Berikan efek transisi border biru menyala (#3B82F6) dan pendaran halus (focus ring) saat kolom input form diklik atau diisi.
2. Interactive Star Rating: Pada halaman Kirim Testimoni, buat ikon bintang membesar dengan efek memantul ringan (spring animation) saat dipilih atau diarahkan kursor.
3. Success Checkmark Animation: Tambahkan animasi ikon centang hijau Emerald (#10B981) yang mulus ketika formulir booking atau testimoni berhasil dikirim.
4. Halaman Kontak: Tampilkan kartu informasi lokasi Pulo Gebang, jam buka (09.30–21.30), tombol Google Maps, dan WhatsApp dengan tampilan kartu Carbon Slate ber-border metalik yang rapi.
5. Pertahankan seluruh handler pengiriman form dan tautan eksternal yang sudah ada.
```

---

## Tahap 6: Redesign & Motion Halaman Tentang & FAQ

Jalankan `/new` di OpenCode CLI, lalu salin dan tempel prompt berikut:

```text
Sebelum mengeksekusi perubahan kode:
1. Cek semua daftar skill yang kamu miliki saat ini.
2. Aktifkan dan terapkan skill yang relevan untuk tugas content presentation, accordion animation, dan scroll-triggered motion.
3. Sebutkan skill apa saja yang kamu aktifkan beserta rencana kerjamu sebelum mengedit file.

TUGAS TAHAP 6 (HALAMAN TENTANG & FAQ):
Desain ulang halaman Tentang dan halaman FAQ menggunakan tema Dark Tech Metallic dengan motion berikut:
1. Smooth Accordion Expand (FAQ): Buat daftar pertanyaan FAQ membuka dan menutup dengan transisi ketinggian (height) yang mulus (300ms) disertai rotasi ikon panah 180 derajat dan perubahan warna border aktif menjadi Electric Blue (#3B82F6).
2. Scroll-Triggered Feature Reveal (Tentang): Tampilkan poin keunggulan utama Nexora Data (Diagnosa Gratis, Harga Disepakati Sebelum Dikerjakan, Garansi Panjang) dalam kartu ber-border metalik yang muncul berurutan saat di-scroll.
3. Lakukan pengecekan akhir pada seluruh halaman untuk memastikan konsistensi warna gelap metalik, keterbacaan teks, responsivitas mobile, dan dukungan prefers-reduced-motion.
```
