# CMS Konten Publik — Design

Tanggal: 15 November 2026
Status: menunggu persetujuan owner
Item roadmap: Phase 7 — `CMS hero/konten/layanan/galeri` (PRD BE-05)

## 1. Tujuan

Owner dan Admin bisa mengubah hero beranda, katalog layanan, dan galeri
before-after dari dashboard, tanpa deploy dan tanpa menyentuh kode. Perubahan
langsung tampil di situs publik.

Alasan: sebagian besar isi beranda sekarang hardcoded di komponen (`components/home/hero.tsx`,
`components/home/services-grid.tsx`, `app/layanan/page.tsx`, `lib/gallery.ts`).
Setiap ganti judul, harga jasa, atau foto hasil servis saat ini berarti commit.

## 2. Goals

- Hero beranda: eyebrow, judul, subjudul, hingga tiga badge bukti, foto + alt.
- Layanan: empat kartu beranda, empat tautan layanan tambahan, empat blok
  `/layanan` (judul, lead, foto, alt).
- Galeri before-after: tambah/ubah/hapus kasus, unggah dua foto per kasus
  (sebelum & sesudah), atur urutan, sembunyikan lewat `is_active`.
- Foto galeri diunggah dari dashboard ke bucket **publik** terpisah.
- Semua perubahan tercatat di `audit_logs` dan langsung tampil
  (`revalidateTag`), sama seperti modul tarif.
- Situs tidak pernah kosong: tiap bagian punya fallback statis bila tabel kosong
  atau migrasi belum dijalankan.

## 3. Non-goals

- FAQ, alur proses, "kenapa memilih kami", CTA bawah, footer, halaman Tentang:
  tetap di kode. Bukan bagian BE-05.
- Approval berlapis untuk konten. PRD hanya mewajibkan approval untuk **tarif**
  (sudah ada di migrasi 017). Konten langsung tersimpan.
- Rich text/HTML, page builder generik, multi-bahasa, pemotongan gambar (crop).
- Pemilih ikon bebas. Ikon kartu ditentukan dari `slug` di kode.

## 4. Anti-goals (gagal walau fitur jalan)

- Halaman publik kehilangan konten atau error 500 saat tabel kosong/migrasi
  belum jalan.
- Foto unit pelanggan bocor ke galeri publik. Bucket `gallery` terpisah dari
  `service-photos` (privat).
- Halaman publik berubah menjadi dynamic per request hanya karena konten ada di
  DB. Tetap memakai `"use cache"` + tag, seperti `lib/rates-data.ts`.
- Admin bisa menyimpan teks kosong atau gambar tanpa alt.

## 5. Batasan

- Migrasi `018_site_content.sql`, dijalankan **setelah** `017` dan **sebelum**
  kode naik (urutan deploy sama seperti runbook tarif).
- Tanpa dependency baru. Semua komentar dan teks UI Bahasa Indonesia.
- Teks di DB dibatasi `check` panjang, bukan hanya di zod.
- Format gambar: JPG/PNG/WebP, maksimal 5 MB (memakai ulang
  `validateAttachment` dari `lib/admin/attachments.ts`).
- Modul izin baru `content`; teknisi tidak punya akses.

## 6. Pendekatan

| Opsi | Isi | Trade-off |
|---|---|---|
| **A (dipilih)** | Tiga tabel bertipe: `site_hero` (singleton), `service_offerings` (list), `gallery_items` (list) | Mengulang bentuk `service_rates` yang sudah terbukti: constraint DB kuat, API & form per bagian, mudah di-audit. Biaya: satu migrasi berisi tiga tabel |
| B | Satu tabel `site_pages (slug, data jsonb)` | Migrasi paling pendek, tapi validasi pindah ke zod, diff/audit berupa blob, dan menyimpan form menimpa seluruh bagian |
| C | `site_content (section, key, value)` | Fleksibel per field, tapi butuh mesin form generik dan halaman publik jadi peta string tanpa tipe |

A dipilih karena paling sedikit keputusan baru: pola loader, API, audit, dan
`revalidateTag`-nya sudah ada di modul tarif, dan constraint DB menjaga isi
tetap wajar.

## 7. Desain

### 7.1 Skema (migrasi 018)

```sql
-- Singleton hero. Satu baris, id selalu true.
create table public.site_hero (
  id boolean primary key default true check (id),
  eyebrow text not null check (char_length(btrim(eyebrow)) between 1 and 80),
  title text not null check (char_length(btrim(title)) between 1 and 90),
  subtitle text not null check (char_length(btrim(subtitle)) between 1 and 300),
  badge_1 text check (badge_1 is null or char_length(btrim(badge_1)) between 1 and 60),
  badge_2 text check (badge_2 is null or char_length(btrim(badge_2)) between 1 and 60),
  badge_3 text check (badge_3 is null or char_length(btrim(badge_3)) between 1 and 60),
  image_url text not null check (image_url ~ '^(/|https://)'),
  image_alt text not null check (char_length(btrim(image_alt)) between 1 and 160),
  updated_at timestamptz not null default now()
);

create table public.service_offerings (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('utama', 'tambahan', 'detail')),
  slug text not null check (slug ~ '^[a-z0-9-]{1,40}$'),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text check (description is null or char_length(description) <= 300),
  href text check (href is null or href ~ '^(/|https://)'),
  image_url text check (image_url is null or image_url ~ '^(/|https://)'),
  image_alt text check (image_alt is null or char_length(btrim(image_alt)) between 1 and 160),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, slug),
  -- blok /layanan wajib punya foto + alt; kartu beranda wajib punya tautan
  check (kind <> 'detail' or (image_url is not null and image_alt is not null)),
  check (kind <> 'utama' or href is not null),
  -- slug terikat ke perangkat, karena /layanan memakai estimates[slug]
  check (kind = 'tambahan' or slug in ('hp', 'laptop', 'pc', 'printer'))
);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  device text not null check (device in ('hp', 'laptop', 'pc', 'printer')),
  device_model text not null check (char_length(btrim(device_model)) between 1 and 60),
  title text not null check (char_length(btrim(title)) between 1 and 90),
  complaint text not null check (char_length(btrim(complaint)) between 1 and 300),
  solution text not null check (char_length(btrim(solution)) between 1 and 300),
  duration text not null check (char_length(btrim(duration)) between 1 and 30),
  before_url text not null check (before_url ~ '^(/|https://)'),
  before_alt text not null check (char_length(btrim(before_alt)) between 1 and 160),
  after_url text not null check (after_url ~ '^(/|https://)'),
  after_alt text not null check (char_length(btrim(after_alt)) between 1 and 160),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

- Indeks publik: `(kind, sort_order)` dan `(sort_order)` parsial `where is_active`.
- Trigger `set_updated_at` untuk ketiga tabel (fungsi sudah ada).
- RLS: `select` untuk `authenticated` dengan `has_permission('content','view')`;
  insert/update untuk `has_permission('content','manage')`; delete untuk
  `has_permission('content','delete')`. `anon` tidak diberi grant — halaman
  publik membaca lewat service role di loader.
- Seed 018 memuat isi yang sekarang tampil (hero, 4+4+4 layanan, 4 kasus galeri)
  supaya migrasi netral: tampilan tidak berubah setelah migrasi. `badge_3`
  di-seed sebagai "Garansi Panjang" — teks kebijakan toko, sesuai keputusan
  owner 15 November 2026.
- Modul izin: perluas `staff_permissions_module_check` dengan `'content'`, lalu
  beri `view+manage` untuk semua profil `admin` aktif (pola migrasi 017).

### 7.2 Storage

- Bucket baru `gallery`, `public = true`, batas 5 MB, mime JPG/PNG/WebP.
  Publik disengaja: foto galeri memang tampil ke pengunjung dan harus bisa
  dioptimasi `next/image`.
- Unggah dan hapus lewat Route Handler memakai service role **setelah** cek sesi
  dan izin, sama seperti foto order. Path: `<uuid>.<ext>` di root bucket.
- `next.config.ts` menambah `images.remotePatterns` dari
  `NEXT_PUBLIC_SUPABASE_URL` (hostname + `pathname: '/storage/v1/object/public/gallery/**'`).
  Tanpa ini `next/image` menolak URL Supabase.
- URL gambar yang diterima hanya: path lokal (`/images/...`) atau URL publik
  bucket ini. Divalidasi di zod, bukan di DB (DB tidak tahu host env).
- Hapus baris galeri juga menghapus objeknya bila URL itu tidak dipakai di
  `gallery_items`, `site_hero`, maupun `service_offerings` (tiga hitungan
  kecil; mencegah foto yang masih dipakai hero ikut terhapus). Unggahan yang
  tidak pernah disimpan tidak dibersihkan — `shortcut:` catat di route unggah.

### 7.3 Loader & cache

- `lib/site-content.ts`: tipe publik (`SiteHero`, `ServiceOffering`,
  `GalleryCase`, `SiteContent`), **nilai fallback statis** (dipindah dari
  komponen & `lib/gallery.ts`), fungsi murni `composeSiteContent(rows)` dengan
  fallback **per bagian** (hero kosong tidak mengosongkan layanan), dan
  `filterGalleryCases`.
- Query mengambil **semua** baris (tanpa filter `is_active`); penyaringan
  `is_active` terjadi di `composeSiteContent`. Fallback hanya aktif bila tabel
  benar-benar mengembalikan nol baris (migrasi belum jalan/seed hilang).
  Konsekuensi yang disengaja: menyembunyikan semua kasus galeri berarti galeri
  kosong, bukan memunculkan empat contoh statis lagi. Ini berbeda dari
  `lib/rates-data.ts` yang memfilter di SQL; alasannya: `is_active` di galeri
  adalah tombol "sembunyikan", bukan "kembalikan contoh".
- `lib/site-content-data.ts`: `getSiteContent()` — `"use cache"`,
  `cacheLife("hours")`, `cacheTag("site-content")`, tiga query paralel, gagal
  query → fallback penuh (pola `lib/rates-data.ts`, termasuk komentar kenapa
  tidak boleh throw).
- `lib/gallery.ts` dilebur ke `lib/site-content.ts`; tesnya ikut pindah. Nama
  tipe tetap `BeforeAfterItem` agar komponen galeri tidak berubah kontraknya.

### 7.4 API (`app/api/admin/content/*`)

Semua: `getStaffSession()` → `requirePermission(session, "content", "manage")`
→ zod (`lib/supabase/schemas.ts`) → query → `logAudit` → `revalidateTag("site-content", "max")`.

Route DELETE memakai `requirePermission(session, "content", "delete")`, sesuai
konvensi route hapus lain di repo dan `can_delete = false` pada preset admin
operasional. Menyembunyikan data adalah jalan admin untuk "menghapus" tanpa izin
hapus.

| Route | Method | Fungsi |
|---|---|---|
| `hero` | PATCH | Simpan satu-satunya baris hero |
| `services` | POST | Tambah baris layanan |
| `services/[id]` | PATCH, DELETE | Ubah / hapus baris layanan |
| `gallery` | POST | Tambah kasus galeri |
| `gallery/[id]` | PATCH, DELETE | Ubah / hapus kasus galeri (+ hapus objek Storage) |
| `upload` | POST | Form-data `file` → URL publik bucket `gallery` |

Catatan: `revalidateTag` dipanggil juga di PATCH/DELETE galeri dan layanan;
kegagalan audit dicatat tapi tidak membatalkan penyimpanan (perilaku `logAudit`
yang sudah ada).

### 7.5 Admin UI

`app/admin/(dashboard)/konten/page.tsx` (server, `requireStaffPage("content")`,
`export const instant = false` seperti halaman tarif) +
`content-manager.tsx` (client). Tiga tab:

```
[Hero]     eyebrow · judul · subjudul · 3 badge · foto (unggah/ganti) · alt
[Layanan]  tabel per kind (utama/tambahan/detail): judul · deskripsi · href ·
           foto+alt (khusus detail) · urutan · aktif
[Galeri]   daftar kasus: perangkat · model · judul · keluhan · solusi · durasi ·
           foto sebelum + alt · foto sesudah + alt · urutan · aktif
```

Memakai `apiRequest()` (`lib/admin/client-api.ts`) dan primitif
`components/admin/ui`. Alt foto wajib diisi; tombol simpan nonaktif bila kosong.
Pratinjau gambar setelah unggah.

Sidebar: modul `content` ditambahkan ke `MODULES`, `MODULE_LABELS` ("Konten"),
`MODULE_PATHS` (`/admin/konten`), dan preset `operasional`.

### 7.6 Perubahan halaman publik

| File | Perubahan |
|---|---|
| `components/home/hero.tsx` | Terima `hero` dari loader (server component); foto pakai `fill` di kontainer `aspect-[4/3]` karena dimensi unggahan tidak diketahui |
| `components/home/services-grid.tsx` | Terima kartu `utama` + `tambahan`; ikon dipetakan dari `slug` (`hp→Smartphone`, `laptop→Laptop`, `pc→Monitor`, `printer→Printer`, lain → `Wrench`) |
| `app/page.tsx` | Panggil `getSiteContent()` sekali, teruskan ke `Hero`, `ServicesGrid`, `BeforeAfterGallery` |
| `components/home/before-after-gallery.tsx` | Terima `items` sebagai prop; slider tetap client component. Label "Sebelum"/"Sesudah" tetap hardcoded — kolom `before_label`/`after_label` dihapus karena tidak pernah dirender |
| `app/layanan/page.tsx` | Blok dari `kind='detail'`, dipasangkan dengan `estimates[slug]` dari `getPublicRates()` — satu sumber harga dengan `/tarif`, bukan impor statis `lib/content.ts` |

### 7.7 Catatan garansi

`site.guarantee: "Panjang"` bukan salah isi — itu kebijakan toko (keputusan
owner, 15 November 2026). Teks garansi tetap di kode dan tidak masuk CMS.
Salinan publik yang menyebut "garansi 2 minggu"/"14 hari" sudah diubah menjadi
"garansi panjang" (site description, metadata `/tentang`, ticker beranda, dan
FAQ garansi) — tanpa menyebut durasi spesifik, karena kebijakan toko tidak
mematukkan angka. "14 hari terakhir" di ringkasan dashboard adalah jendela data
analitik, bukan garansi, dan tidak diubah.

## 8. Keputusan yang sudah diambil

Ditanyakan oleh reviewer sebelum plan; semuanya dijawab dari konvensi repo, bukan
tebakan produk:

1. Hapus baris butuh izin `delete` (route dan RLS), bukan `manage`.
2. `slug` untuk `kind='utama'` dan `'detail'` terkunci ke `hp|laptop|pc|printer`
   lewat check constraint; `tambahan` bebas.
3. Loader mengambil semua baris; `is_active` disaring di compose; fallback hanya
   saat nol baris.
4. `/layanan` memakai `getPublicRates()` (satu sumber harga dengan `/tarif`).
5. `before_label`/`after_label` dihapus — tidak pernah dirender.
6. Hapus objek Storage hanya bila URL tidak dipakai di tiga tabel; unggahan
   yatim dibiarkan (`shortcut:`).
7. URL gambar dibatasi path lokal atau bucket sendiri, divalidasi di zod.
8. Seed `badge_3` = "Garansi Panjang" sesuai kebijakan toko; `site.guarantee`
   tidak diubah.

## 9. Yang diserahkan ke builder

- Bentuk form admin: inline-edit vs modal per baris. Pilih yang paling sedikit
  kode dengan `components/admin/ui` yang ada.
- Apakah `services/[id]` dan `gallery/[id]` digabung menjadi satu route
  `[section]/[id]`. Boleh digabung bila Zod-nya tetap jelas.
- Nama akhir tipe di `lib/site-content.ts` (kontrak komponen galeri harus tetap).
- Apakah `site_hero` perlu kolom `created_by`. Audit log sudah menyimpan pelaku.

## 10. Verifikasi

- `npm test` (tes baru: compose/fallback `lib/site-content.test.ts`, skema zod),
  `npx tsc --noEmit`, `npx eslint .`, `npm run build`.
- Manual: jalankan migrasi 018 di project uji, ubah hero → beranda berubah tanpa
  deploy; unggah foto galeri → tampil di beranda dan `/layanan`; kosongkan tabel
  → situs tetap memakai fallback statis.
- Cek izin: teknisi menerima 403 di semua route `content`; admin bisa mengubah;
  owner bisa menghapus.

## 11. Risiko

- **Urutan deploy:** kode naik sebelum migrasi 018 = error baca tabel. Jalankan
  migrasi dulu (runbook baru `docs/runbooks/2026-11-15-cms-konten.md`).
- **Bucket publik:** siapa pun yang tahu URL bisa mengunduh foto. Jangan pernah
  mengunggah foto unit pelanggan ke bucket ini; alt dan label harus tidak memuat
  data pribadi.
- **Cache:** `revalidateTag` hanya berlaku untuk cache data, bukan HTML statis
  yang sudah dikirim CDN. Halaman memakai `cacheComponents`, jadi efeknya sama
  dengan halaman tarif; verifikasi manual sebelum deploy.
- **`next/image`:** `remotePatterns` bergantung pada env saat build; build tanpa
  `NEXT_PUBLIC_SUPABASE_URL` akan menolak gambar galeri (fallback statis tetap
  tampil).
