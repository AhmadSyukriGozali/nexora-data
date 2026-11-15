# Runbook konten situs (2026-11-15)

Migrasi `018_site_content.sql` memindahkan teks hero, kartu layanan, dan galeri
before–after dari kode ke database, plus bucket publik `gallery` dan modul izin
`content`. Dokumen ini juga mencakup migrasi fitur sebelumnya yang belum
dijalankan di production: `015` (booking), `016` (integritas laporan), dan `017`
(tarif).

**Aturan utama: migrasi dulu, deploy kode sesudahnya.** Kode lama tetap jalan
setelah migrasi, tapi kode baru akan gagal (atau memakai data contoh) sebelum
tabel dan bucket ada.

## Prasyarat

- Migrasi `001`–`014` sudah diterapkan (lihat
  `docs/runbooks/2026-11-13-foundation-migrations.md`).
- Akses SQL Editor project Supabase (role `postgres`).
- `NEXT_PUBLIC_SUPABASE_URL` tersedia saat **build** aplikasi: `next.config.ts`
  memakai host itu untuk `images.remotePatterns`. Build tanpa env hanya
  mengizinkan gambar lokal, dan foto galeri dari Supabase akan ditolak
  `next/image`.

## Urutan migrasi

Jalankan satu file utuh per query, urut. Setiap file punya `begin;`/`commit;`.

| Urutan | File | Isi |
|---|---|---|
| 1 | `015_service_bookings.sql` | Tabel `service_bookings`, policy publik terbatas, kolom `order_id` |
| 2 | `016_report_integrity.sql` | Snapshot modal sparepart, konversi booking atomik, indeks laporan |
| 3 | `017_service_rates.sql` | Tabel `service_rates` + `rate_proposals`, bucket/gambar tarif bila ada |
| 4 | `018_site_content.sql` | Tabel `site_hero`, `service_offerings`, `gallery_items`, RLS, bucket publik `gallery`, modul izin `content`, seed konten |

`015`–`017` tidak saling bergantung ke `018`, tapi `018` memakai
`has_permission()` dari `006` dan tabel `profiles` dari `001`. Jalankan berurutan
agar mudah dilacak.

## Verifikasi setelah migrasi

```sql
-- 015
select to_regclass('public.service_bookings');

-- 016
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'invoice_items'
  and column_name like 'cost%';

-- 017
select to_regclass('public.service_rates'), to_regclass('public.rate_proposals');

-- 018: tabel, bucket, izin, seed
select to_regclass('public.site_hero'),
       to_regclass('public.service_offerings'),
       to_regclass('public.gallery_items');

select id, public, file_size_limit from storage.buckets where id = 'gallery';
-- Harus public = true, batas 5242880.

select module, can_view, can_manage, can_delete
from public.staff_permissions where module = 'content';
-- Admin aktif: view+manage true, delete false. Owner tidak punya baris (selalu penuh).

select
  (select count(*) from public.site_hero) as hero,
  (select count(*) from public.service_offerings) as layanan,
  (select count(*) from public.gallery_items) as galeri;
-- Harus 1, 12, 4.

select policyname from pg_policies
where schemaname = 'public'
  and tablename in ('site_hero', 'service_offerings', 'gallery_items');
```

Kalau PostgREST masih membalas "tabel tidak dikenal":

```sql
notify pgrst, 'reload schema';
```

## Uji manual setelah deploy

Semua uji ini dilakukan dari dashboard `/admin/konten` (login owner/admin) dan
situs publik.

1. **Hero tanpa deploy.** Ubah judul hero → Simpan → buka `/` di jendela
   penyamaran. Judul baru muncul. Cache halaman bertag `site-content`; kalau
   masih lama, tunggu ±1 menit atau simpan sekali lagi (setiap simpan memanggil
   `revalidateTag`).
2. **Unggah foto galeri.** Tab Galeri → tambah kasus → unggah foto sebelum dan
   sesudah (JPG/PNG/WebP ≤5 MB) → isi teks alt → Simpan. Foto tampil di beranda
   dan di `/admin/konten` setelah `router.refresh()`. URL foto berawalan
   `https://<project>.supabase.co/storage/v1/object/public/gallery/`.
3. **Sembunyikan semua galeri.** Matikan "Tampilkan di beranda" pada semua kasus
   → beranda menampilkan galeri kosong, **bukan** empat contoh statis. Ini
   perilaku yang disengaja.
4. **Kosongkan tabel = contoh statis.** Untuk database uji: `truncate
   public.gallery_items; truncate public.service_offerings; truncate
   public.site_hero;` → beranda kembali memakai data contoh di
   `lib/site-content.ts`. Jangan lakukan di production.
5. **Hapus kasus galeri.** Hapus satu kasus → baris hilang dan kedua objek
   Storage ikut terhapus bila tidak dipakai hero/layanan/kasus lain. Objek yang
   masih dipakai harus tetap ada.
6. **Izin per role.**
   - Teknisi: menu Konten tidak muncul; membuka `/admin/konten` dialihkan; semua
     `POST/PATCH/DELETE /api/admin/content/*` membalas 403.
   - Admin operasional: bisa membuka dan menyimpan; tombol Hapus tidak muncul;
     `DELETE` langsung ke API membalas 403.
   - Owner: semua aksi boleh.
7. **Audit.** Setelah uji di atas, cek:

   ```sql
   select action, entity, entity_id, created_at
   from public.audit_logs
   where action like 'content.%'
   order by created_at desc limit 20;
   ```

   Harus ada `content.hero.update`, `content.service.*`, `content.gallery.*`,
   dan `content.image.upload`.

## Arti error

| Pesan | Penyebab | Tindakan |
|---|---|---|
| `Validasi gagal` + `details` | Field kosong/kepanjangan, tautan bukan `/` atau `https://`, atau URL gambar bukan bucket `gallery` | Perbaiki isian; alt foto wajib bila foto diisi. |
| `Data melanggar aturan validasi.` (422, kode `23514`) | Check constraint DB: detail tanpa foto, kartu tanpa `href`, slug di luar hp/laptop/pc/printer | Sama seperti di atas; zod biasanya menangkap lebih dulu. |
| `Data sudah ada (duplikat).` (409) | `unique (kind, slug)` | Ganti slug atau ubah baris yang sudah ada. |
| `Akses ditolak.` (403) | RLS/izin: admin mencoba DELETE, teknisi membuka modul | Bukan bug; sesuaikan harapan role. |
| `relation "site_hero" does not exist` | `018` belum jalan atau cache PostgREST | Jalankan `018`, lalu `notify pgrst, 'reload schema';`. |
| Foto 400/blank di beranda | Build tanpa `NEXT_PUBLIC_SUPABASE_URL`, atau URL bukan dari bucket `gallery` | Build ulang dengan env benar; unggah ulang foto. |
| Perubahan tidak muncul | Cache `site-content` belum kedaluwarsa | Simpan sekali lagi (revalidate) atau tunggu satu jam. |
| `Ukuran foto maksimal 5 MB.` | Berkas > 5 MB | Perkecil foto. |

## Rollback

`018` bisa dilepas tanpa menyentuh data bisnis, tapi konten yang sudah diedit
akan hilang dan halaman publik kembali ke data contoh di kode.

```sql
begin;

drop table if exists public.gallery_items;
drop table if exists public.service_offerings;
drop table if exists public.site_hero;

delete from public.staff_permissions where module = 'content';
alter table public.staff_permissions
  drop constraint if exists staff_permissions_module_check;
alter table public.staff_permissions
  add constraint staff_permissions_module_check
  check (module in (
    'dashboard', 'orders', 'customers', 'devices',
    'invoices', 'spareparts', 'warranties', 'testimonials',
    'bookings', 'rates'
  ));

commit;
```

Hapus objek bucket lebih dulu lewat Storage API/dashboard, lalu:

```sql
delete from storage.buckets where id = 'gallery';
```

`015`–`017` dianggap **maju saja (forward-only)** setelah ada data booking,
invoice snapshot, atau tarif baru. Untuk kembali ke kode lama, deploy kode lama
**setelah** migrasi, bukan sebelum.

## Urutan deploy ringkas

1. Jalankan `015` → `018` di Supabase, verifikasi dengan query di atas.
2. Pastikan env build lengkap (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
3. Deploy aplikasi.
4. Uji manual 1–7 di atas dengan akun owner, admin, dan teknisi nyata.
5. Pantau `audit_logs` (`content.%`) dan ukuran bucket `gallery` beberapa hari
   pertama.
