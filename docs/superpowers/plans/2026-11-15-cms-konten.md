# CMS Konten Publik Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Owner dan Admin mengubah hero beranda, katalog layanan, dan galeri before-after dari dashboard, tanpa deploy dan tanpa membuat situs publik kosong/error.

**Architecture:** Tiga tabel bertipe di Supabase (`site_hero`, `service_offerings`, `gallery_items`) + bucket publik `gallery`. Loader `"use cache"` bertag `site-content` dengan fallback statis per bagian (pola `lib/rates-data.ts`). API admin di `app/api/admin/content/*`, UI di `/admin/konten`, modul izin `content`.

**Tech Stack:** Next.js 16 App Router (cacheComponents), Supabase (RLS, Storage), zod, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-15-cms-konten-design.md`

## Global Constraints

- Semua komentar kode dan teks UI Bahasa Indonesia.
- Tanpa dependency baru.
- Harga/tarif tidak disentuh: tetap milik modul `rates` (migrasi 017).
- Teks garansi "Panjang" adalah kebijakan toko; `site.guarantee` tidak diubah.
- Bucket `gallery` terpisah dari `service-photos`; foto unit pelanggan tidak boleh ke situ.
- Verifikasi tiap task sebelum klaim selesai: test yang relevan + `npx tsc --noEmit` + `npx eslint` pada file yang disentuh; task terakhir jalankan `npm run build`.
- Migrasi 018 wajib dijalankan sebelum kode CMS naik ke deploy (runbook Task 7).
- Modul `content`: admin operasional dapat `view`+`manage`, teknisi tidak punya apa-apa, `delete` hanya owner.

## Prasyarat sebelum Task 1

Working tree sekarang memuat batch pekerjaan sebelumnya (booking, cek garansi,
tarif & approval, laporan owner, galeri beranda, migrasi 015–017) yang sudah
hijau (83 tes, tsc, eslint, build tervalidasi) tetapi belum di-commit. Task 2
dan Task 3 menyentuh file yang sama (`components/home/*`, `app/layanan/page.tsx`,
`app/page.tsx`), jadi menumpuk dua batch di satu commit akan mencampur riwayat.

**Wajib dikerjakan dulu:** commit batch menggantung per fitur (±5 commit atomik:
booking, garansi publik, tarif & approval, laporan owner, galeri beranda +
salinan perbaikan garansi "panjang"), baru mulai Task 1. Butuh persetujuan owner
karena AGENTS.md melarang commit tanpa diminta.

## Review Focus

1. Admin menyembunyikan semua kasus galeri (`is_active=false` semua): galeri tampil kosong dengan empty state, bukan empat contoh statis muncul lagi. (tes: Task 2, `composeSiteContent` baris nol vs semua nonaktif)
2. Migrasi 018 belum dijalankan: semua query gagal → seluruh bagian memakai fallback statis, tidak pernah throw ke halaman. (tes: Task 2 compose dengan nilai kosong; perilaku catch loader direview di Task 3)
3. Unggahan 6 MB atau format GIF/HEIC ditolak dengan pesan jelas, tidak menulis apa pun ke bucket. (route unggah Task 5; precheck klien Task 6)
4. Teks melebihi batas kolom DB ditolak zod (422 dengan detail path), bukan error DB 500. (tes: Task 4 `lib/supabase/schemas.test.ts`)
5. Staf tanpa izin: teknisi/role lain mendapat 403 di semua route `content`; DELETE tanpa izin `delete` → 403. (guard Task 5; uji manual curl Task 7)

---

### Task 1: Migrasi `018_site_content.sql`

**Files:**
- Create: `supabase/migrations/018_site_content.sql`

**Interfaces:**
- Produces: tabel `public.site_hero` (singleton, `id boolean primary key default true check (id)`), `public.service_offerings`, `public.gallery_items` dengan kolom dan check persis seperti §7.1 spec (termasuk `check (kind = 'tambahan' or slug in ('hp','laptop','pc','printer'))`, tanpa kolom label foto). Bucket `gallery` public, 5 MB, mime JPEG/PNG/WebP. Modul `'content'` ditambahkan ke `staff_permissions_module_check` dan admin aktif diberi `view+manage`.
- Consumes: fungsi `public.set_updated_at()` dan `public.has_permission()`/`public.is_owner()` dari migrasi 001/002/006.

- [x] **Step 1: Tulis migrasi**
  Struktur meniru `017_service_rates.sql`: `begin;` … `commit;`, trigger `set_updated_at` per tabel, indeks publik `(kind, sort_order)` dan `(sort_order) where is_active`, `revoke all ... from anon`, grant `select` untuk `authenticated` dengan policy `has_permission('content','view')`. Berbeda dari 017 (yang menulis lewat RPC transaksi): di sini staf menulis langsung, jadi policy `insert`/`update` (`has_permission('content','manage')`) dan `delete` (`has_permission('content','delete')`) dibuat eksplisit.
- [x] **Step 2: Seed**
  Seed isi yang sekarang tampil: hero (badge_3 `"Garansi Panjang"`), 4 baris `utama` + 4 `tambahan` (dari `components/home/services-grid.tsx`), 4 `detail` (dari `app/layanan/page.tsx` `serviceBlocks`), 4 kasus galeri (dari `lib/gallery.ts`, tanpa kolom label). Semua `on conflict ... do nothing`.
- [x] **Step 3: Verifikasi sintaks & konsistensi dengan kode**
  Run: `npx eslint supabase/migrations/018_site_content.sql 2>$null; npx tsc --noEmit`
  Expected: tsc bersih. SQL direview manual terhadap §7.1 spec (kolom, check, RLS, seed) — tidak ada runner SQL lokal.
- [ ] **Step 4: Commit**
  ```bash
  git add supabase/migrations/018_site_content.sql
  git commit -m "feat(db): konten situs, bucket galeri, dan modul izin konten"
  ```

---

### Task 2: `lib/site-content.ts` — tipe, fallback statis, compose (TDD)

**Files:**
- Create: `lib/site-content.ts`
- Create: `lib/site-content.test.ts`
- Delete: `lib/gallery.ts`, `lib/gallery.test.ts`
- Modify: `components/home/hero.tsx` (copy dipindah, render belum berubah), `components/home/services-grid.tsx`, `app/layanan/page.tsx` (`serviceBlocks`), `components/home/before-after-gallery.tsx` (import)

**Interfaces:**
- Produces:
  ```ts
  export type DeviceCategory = "all" | "laptop" | "hp" | "pc" | "printer";
  export type SiteHero = { eyebrow: string; title: string; subtitle: string; badges: string[]; imageUrl: string; imageAlt: string };
  export type ServiceOffering = { id: string; kind: "utama" | "tambahan" | "detail"; slug: string; title: string; description: string; href: string; imageUrl: string; imageAlt: string; sort: number };
  export type GalleryCase = { id: string; title: string; device: Exclude<DeviceCategory, "all">; deviceModel: string; complaint: string; solution: string; duration: string; before: { src: string; alt: string }; after: { src: string; alt: string } };
  export type SiteHeroRow = { eyebrow: string; title: string; subtitle: string; badge_1: string | null; badge_2: string | null; badge_3: string | null; image_url: string; image_alt: string };
  export type ServiceOfferingRow = { id: string; kind: "utama" | "tambahan" | "detail"; slug: string; title: string; description: string | null; href: string | null; image_url: string | null; image_alt: string | null; sort_order: number | null; is_active: boolean };
  export type GalleryItemRow = { id: string; device: Exclude<DeviceCategory, "all">; device_model: string; title: string; complaint: string; solution: string; duration: string; before_url: string; before_alt: string; after_url: string; after_alt: string; sort_order: number | null; is_active: boolean };
  export const staticHero: SiteHero;
  export const staticOfferings: ServiceOffering[];   // 12 baris statis dari 3 komponen, id = slug
  export const staticGallery: GalleryCase[];          // 4 kasus, tanpa kolom label
  export type SiteContent = { hero: SiteHero; services: ServiceOffering[]; gallery: GalleryCase[] };
  export function composeSiteContent(hero: SiteHeroRow | null, offerings: ServiceOfferingRow[], gallery: GalleryItemRow[]): SiteContent;
  export function filterGalleryCases(items: GalleryCase[], category: DeviceCategory): GalleryCase[];
  export function validateImageUrl(url: string): boolean;  // /^\/ atau URL publik bucket gallery dari env; env kosong → hanya /^\/; env dibaca per pemanggilan (bukan di-cache saat import) supaya bisa di-stub di tes
  export function serviceIcon(slug: string): LucideIcon;    // hp→Smartphone, laptop→Laptop, pc→Monitor, printer→Printer, lain→Wrench
  ```
- Consumes: `deviceOrder` & tipe dari `lib/content.ts`; `site` dari `lib/site.ts`.

- [x] **Step 1: Tulis tes gagal di `lib/site-content.test.ts`**
  Pindahkan isi `lib/gallery.test.ts` (filter kategori, minimal 4 item, kategori lengkap) lalu tambah: (a) `composeSiteContent(null, [], [])` mengembalikan fallback statis penuh; (b) baris DB nonaktif semua galeri → `gallery: []` (Review Focus 1); (c) fallback per bagian: offerings kosong tetapi hero row ada → hero dari DB, layanan statis; (d) `badge_1..3` null tersaring dari `badges`; (e) `validateImageUrl("/images/a.webp")` true, `https://evil.com/a.jpg` false, URL bucket env true (mock env via `vi.stubEnv`).
- [x] **Step 2: Jalankan tes, pastikan gagal**
  Run: `npx vitest run lib/site-content.test.ts`
  Expected: FAIL (module tidak ada).
- [x] **Step 3: Implementasi `lib/site-content.ts`**
  Pindahkan: copy hero dari `components/home/hero.tsx` (badge = 3 teks statis), kartu+tambahan dari `components/home/services-grid.tsx`, blok `/layanan` dari `app/layanan/page.tsx`, kasus galeri dari `lib/gallery.ts` (buang `before.label`/`after.label`). `composeSiteContent`: fallback hanya saat array yang diterima kosong (`length === 0`) per bagian; baris aktif disort `sort_order` lalu dipetakan. Hapus `lib/gallery.ts` + tesnya; perbaiki semua import (`before-after-gallery.tsx` memakai `filterGalleryCases` & `GalleryCase`).
- [x] **Step 4: Jalankan tes, pastikan lulus**
  Run: `npx vitest run lib/site-content.test.ts`
  Expected: PASS.
- [x] **Step 5: Verifikasi types & linter**
  Run: `npx tsc --noEmit; npx eslint lib/site-content.ts lib/site-content.test.ts components/home components/admin 2>$null`
  Expected: Clean. (Seluruh `components` menjamin tidak ada import `lib/gallery` tersisa.)
- [ ] **Step 6: Commit**
  ```bash
  git add -A lib/site-content.ts lib/site-content.test.ts lib/gallery.ts lib/gallery.test.ts components/home app/layanan/page.tsx
  git commit -m "feat(cms): tipe dan fallback statis konten situs"
  ```

---

### Task 3: Loader bercache + next/image remotePatterns + halaman publik memakai loader

**Files:**
- Create: `lib/site-content-data.ts`
- Modify: `next.config.ts`, `components/home/hero.tsx`, `components/home/services-grid.tsx`, `components/home/before-after-gallery.tsx`, `app/page.tsx`, `app/layanan/page.tsx`

**Interfaces:**
- Produces: `getSiteContent(): Promise<SiteContent>` — `"use cache"`, `cacheLife("hours")`, `cacheTag("site-content")`, tiga query paralel lewat `createSupabaseAdminClient()`; setiap query gagal → `null` untuk bagian itu (compose memakai fallback); tidak pernah throw. Tag invalidasi: `"site-content"`.
- Consumes: `composeSiteContent`, tipe `*Row` dari Task 2; pola `lib/rates-data.ts`.

- [x] **Step 1: Tulis `lib/site-content-data.ts`**
  Salin struktur & komentar penjelasan "kenapa tidak boleh throw" dari `lib/rates-data.ts`.
- [x] **Step 2: `next.config.ts`**
  Tambah `images.remotePatterns` dari `process.env.NEXT_PUBLIC_SUPABASE_URL` (protocol `https`, hostname dari `new URL(...)`, pathname `/storage/v1/object/public/gallery/**`); env kosong → array kosong.
- [x] **Step 3: Halaman publik**
  `app/page.tsx`: `const content = await getSiteContent();` lalu teruskan `content.hero` ke `Hero`, `content.services` ke `ServicesGrid`, `content.gallery` ke `BeforeAfterGallery`. `Hero`/`ServicesGrid` jadi async server component menerima props; `Hero` foto memakai `fill` di kontainer `aspect-[4/3]` yang sudah ada. `BeforeAfterGallery` menerima `items: GalleryCase[]` (masih client component). `app/layanan/page.tsx`: blok dari `content.services` filter `kind === "detail"`, urut sesuai `deviceOrder`; daftar harga memakai `getPublicRates()` (import dari `lib/rates-data.ts`) — bukan `estimates` statis.
- [x] **Step 4: Verifikasi**
  Run: `npm test; npx tsc --noEmit; npx eslint .; npm run build`
  Expected: semua hijau; `/` tetap terprerender (○/◐) di ringkasan build.
- [ ] **Step 5: Commit**
  ```bash
  git add lib/site-content-data.ts next.config.ts components/home app/page.tsx app/layanan/page.tsx
  git commit -m "feat(cms): beranda dan layanan membaca konten dari database"
  ```

---

### Task 4: Skema zod (TDD)

**Files:**
- Modify: `lib/supabase/schemas.ts`, `lib/supabase/schemas.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export const heroUpdateSchema: ZodType<HeroUpdateInput>;       // strictObject: eyebrow ≤80, title ≤90, subtitle ≤300, badge_1..3 string|null ≤60, image_url ≤400 (refine validateImageUrl), image_alt ≤160
  export const serviceOfferingCreateSchema: ZodType<ServiceOfferingCreateInput>; // strictObject: kind enum, slug /^[a-z0-9-]{1,40}$/, title ≤80, description? ≤300, href? ≤200 ^(/|https://), image_url? (validateImageUrl), image_alt? ≤160, sort_order 0..9999 default 0, is_active default true; superRefine: detail wajib image_url+image_alt, utama wajib href, kind≠tambahan → slug ∈ device keys
  export const serviceOfferingUpdateSchema: ZodType<Partial<ServiceOfferingCreateInput>>; // .partial() TANPA superRefine lintas-field: PATCH parsial tidak boleh ditolak hanya karena image_url/href tidak ikut dikirim; konsistensi akhir dijaga check constraint DB (23514 → 422 lewat dbErrorResponse)
  export const galleryItemCreateSchema: ZodType<GalleryItemCreateInput>; // device: deviceTypeSchema, device_model ≤60, title ≤90, complaint ≤300, solution ≤300, duration ≤30, before_url/before_alt/after_url/after_alt wajib, sort_order, is_active
  export const galleryItemUpdateSchema = galleryItemCreateSchema.partial();
  ```
- Consumes: `validateImageUrl` dari Task 2; `deviceTypeSchema` yang sudah ada.

- [x] **Step 1: Tulis tes gagal di `lib/supabase/schemas.test.ts`**
  Kasus: field wajib kosong/terlalu panjang ditolak dengan path; `kind='detail'` tanpa `image_url` ditolak; `kind='utama'` slug `sabun` ditolak; `kind='tambahan'` slug bebas diterima; `image_url` domain asing ditolak; PATCH parsial tanpa field gambar diterima (Review Focus 4).
- [x] **Step 2: Jalankan, pastikan gagal**
  Run: `npx vitest run lib/supabase/schemas.test.ts`
  Expected: FAIL.
- [x] **Step 3: Implementasi kelima skema**
  Pesan error Bahasa Indonesia; gunakan `.refine`/`superRefine`, tanpa dependency baru.
- [x] **Step 4: Jalankan, pastikan lulus**
  Run: `npx vitest run lib/supabase/schemas.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  ```bash
  git add lib/supabase/schemas.ts lib/supabase/schemas.test.ts
  git commit -m "feat(cms): validasi zod konten situs"
  ```

---

### Task 5: API admin `app/api/admin/content/*`

**Files:**
- Create: `app/api/admin/content/hero/route.ts` (PATCH)
- Create: `app/api/admin/content/services/route.ts` (POST)
- Create: `app/api/admin/content/services/[id]/route.ts` (PATCH, DELETE)
- Create: `app/api/admin/content/gallery/route.ts` (POST)
- Create: `app/api/admin/content/gallery/[id]/route.ts` (PATCH, DELETE)
- Create: `app/api/admin/content/upload/route.ts` (POST)

**Interfaces:**
- Produces: kontrak respons `jsonOk(row)` / `jsonError`; upload mengembalikan `{ url: string }` (URL publik bucket). Semua route: `getStaffSession()` → 401; `requirePermission(session, "content", "manage")` → 403 (DELETE memakai `"delete"`); `parseBody`/zod → 422; supabase error lewat `dbErrorResponse`; `logAudit` lalu `revalidateTag("site-content", "max")`.
- Consumes: skema Task 4; `validateAttachment`, `attachmentExtension`, `MAX_ATTACHMENT_BYTES` dari `lib/admin/attachments.ts`; `GALLERY_BUCKET` konstanta baru di `lib/site-content.ts` (`export const GALLERY_BUCKET = "gallery"`).

- [x] **Step 1: Route hero (PATCH)**
  `.upsert({ id: true, ...body })` pada `site_hero` (PK boolean, conflict di `id`); `updated_at` diisi trigger; audit `content.hero.update`.
- [x] **Step 2: Route services (POST) + services/[id] (PATCH/DELETE)**
  PATCH `.eq("id", id)`; DELETE memanggil helper bersihkan gambar: fungsi murni `galleryObjectPath(url): string | null` di `lib/site-content.ts` (hanya mengembalikan path untuk URL bucket `gallery` milik env; dites di `lib/site-content.test.ts` — URL bucket/host lain → null), lalu di route hitung pemakaian URL di `gallery_items`, `site_hero`, `service_offerings` dan `.storage.from(GALLERY_BUCKET).remove([path])` hanya bila nol.
- [x] **Step 3: Route gallery (POST) + gallery/[id] (PATCH/DELETE)**
  DELETE sama seperti services; audit `content.gallery.*`.
- [x] **Step 4: Route upload (POST)**
  Mirror `app/api/admin/orders/[id]/attachments/route.ts`: cek content-length, `formData()`, `file instanceof File`, `validateAttachment(file)` (Review Focus 3), path `<uuid>.<ext>` di root bucket, unggah service role, kembalikan `getPublicUrl(path).data.publicUrl`. Tidak menulis tabel. Audit `content.image.upload`. `shortcut:` komentar — unggahan yang tidak pernah disimpan tidak dibersihkan.
- [x] **Step 5: Verifikasi**
  Run: `npm test; npx tsc --noEmit; npx eslint app/api/admin/content; npm run build`
  Expected: hijau.
- [ ] **Step 6: Commit**
  ```bash
  git add app/api/admin/content lib/site-content.ts lib/site-content.test.ts
  git commit -m "feat(cms): api konten hero, layanan, galeri, dan unggah foto"
  ```

---

### Task 6: Halaman admin `/admin/konten` + modul izin

**Files:**
- Create: `app/admin/(dashboard)/konten/page.tsx`, `app/admin/(dashboard)/konten/content-manager.tsx`
- Modify: `lib/admin/access.ts` (MODULES + `MODULE_LABELS.content = "Konten"` + `MODULE_PATHS.content = "/admin/konten"` + preset `operasional` dapat `content: { manage: true }`)

**Interfaces:**
- Produces: page server: `requireStaffPage("content")`, `export const instant = false;`, tiga query (semua baris, termasuk nonaktif), prop manager: `{ hero: SiteHeroRow | null; services: ServiceOfferingRow[]; gallery: GalleryItemRow[]; canManage: boolean; canDelete: boolean }`.
- Consumes: `apiRequest` dari `lib/admin/client-api.ts` untuk PATCH/POST JSON; unggah memakai `fetch` + `FormData` langsung (pola `order-attachments.tsx`) karena `apiRequest` memaksa header JSON; primitif `components/admin/ui` (`PageHeader`, `Card`, `EmptyState`) dan `components/admin/form-controls` (`Field`, `inputClass`, `buttonPrimary`, `buttonSmallDanger`, `FormError`).

- [x] **Step 1: `lib/admin/access.ts`**
  Tambah `"content"` ke `MODULES`, label, path, dan preset. `FULL_PERMISSIONS`/`EMPTY_PERMISSIONS` sudah turun dari `MODULES`.
- [x] **Step 2: `page.tsx`**
  Mirror `app/admin/(dashboard)/tarif/page.tsx`: `PageHeader` + error banner `role="alert"` + manager.
- [x] **Step 3: `content-manager.tsx` (client)**
  Tiga tab: Hero (form 9 field + unggah foto + pratinjau), Layanan (tabel per kind: judul, deskripsi, href, foto+alt untuk detail, sort, toggle aktif; tambah baris baru), Galeri (daftar kasus: semua field + unggah sebelum/sesudah + pratinjau + sort + aktif). Simpan → `apiRequest` → `router.refresh()`; tombol simpan nonaktif bila alt kosong; `validateAttachment` precheck sebelum unggah. Ikon kartu dari `serviceIcon(slug)` untuk pratinjau baris `utama`.
- [x] **Step 4: Verifikasi**
  Run: `npm test; npx tsc --noEmit; npx eslint .; npm run build`
  Expected: hijau; `/admin/konten` muncul di build.
- [ ] **Step 5: Commit**
  ```bash
  git add lib/admin/access.ts "app/admin/(dashboard)/konten"
  git commit -m "feat(cms): halaman admin konten dengan tab hero, layanan, galeri"
  ```

---

### Task 7: Runbook, roadmap, verifikasi penuh

**Files:**
- Create: `docs/runbooks/2026-11-15-cms-konten.md`
- Modify: `panduan_refactor/docs/DEVELOPMENT-ROADMAP.md`, `docs/superpowers/plans/2026-11-15-cms-konten.md` (centang)

- [x] **Step 1: Runbook**
  Urutan deploy (migrasi 018 dulu, kode sesudah), cara uji manual: ubah hero → beranda berubah tanpa deploy; unggah foto galeri → tampil di beranda; sembunyikan semua galeri → empty state; kosongkan tabel → fallback statis; uji izin per role (teknisi 403 di semua route `content`, admin tanpa delete → 403 pada DELETE), cek `audit_logs` berisi aksi `content.*`.
- [x] **Step 2: Roadmap**
  Tandai `- [x] CMS hero/konten/layanan/galeri.` dan perbarui baris status Phase 7 → Done (CMS selesai).
- [x] **Step 3: Verifikasi penuh**
  Run: `npm test; npx tsc --noEmit; npx eslint .; npm run build`
  Expected: semua hijau.
- [x] **Step 4: Centang semua checkbox plan ini**
- [ ] **Step 5: Commit**
  ```bash
  git add docs/runbooks/2026-11-15-cms-konten.md panduan_refactor/docs/DEVELOPMENT-ROADMAP.md docs/superpowers/plans/2026-11-15-cms-konten.md
  git commit -m "docs(cms): runbook deploy konten dan update roadmap"
  ```
