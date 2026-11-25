-- =============================================================================
-- Nexora Data — Tahap 24: gabung "kartu utama" ke "blok /layanan"
-- Jalankan SETELAH 023_*.sql.
-- "Kartu utama" (utama) dihapus sebagai jenis; blok per perangkat (detail)
-- menjadi kartu utama di beranda. Sisa 2 jenis: detail + tambahan.
-- =============================================================================

begin;

-- 1. Migrasikan baris utama yang belum punya pasangan detail: isi foto fallback.
update public.service_offerings
set kind = 'detail',
    image_url = coalesce(image_url, case slug
      when 'hp' then '/images/repair-lab.webp'
      when 'laptop' then '/images/laptop-repair-tall.webp'
      when 'pc' then '/images/motherboard-6.webp'
      when 'printer' then '/images/printer-repair.webp'
    end),
    image_alt = coalesce(image_alt, title)
where kind = 'utama'
  and not exists (
    select 1 from public.service_offerings d
    where d.kind = 'detail' and d.slug = public.service_offerings.slug
  );

-- 2. Hapus baris utama yang sudah punya pasangan detail (hindari duplikat).
delete from public.service_offerings u
where u.kind = 'utama'
  and exists (
    select 1 from public.service_offerings d
    where d.kind = 'detail' and d.slug = u.slug
  );

-- 3. Sisa baris utama (slug tidak standar) → hapus, karena detail wajib slug perangkat.
delete from public.service_offerings where kind = 'utama';

-- 4. Perbarui constraint kind.
alter table public.service_offerings
  drop constraint if exists service_offerings_kind_check;
alter table public.service_offerings
  add constraint service_offerings_kind_check
  check (kind in ('tambahan', 'detail'));

-- 5. Aturan foto: hanya detail yang wajib foto.
alter table public.service_offerings
  drop constraint if exists service_offerings_detail_photo_check;
alter table public.service_offerings
  add constraint service_offerings_detail_photo_check
  check (kind <> 'detail' or (image_url is not null and image_alt is not null));

notify pgrst, 'reload schema';
commit;
