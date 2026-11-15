-- =============================================================================
-- Nexora Data — Tahap 18: konten situs publik (hero, layanan, galeri)
-- Jalankan SETELAH 017_service_rates.sql.
--
-- Isi beranda dan /layanan yang sebelumnya hardcoded di komponen pindah ke
-- database supaya owner/admin bisa mengubahnya tanpa deploy. Berbeda dari
-- tarif (017) yang menulis lewat fungsi transaksi + persetujuan owner, konten
-- disimpan langsung: staf dengan izin manage menulis, izin delete menghapus.
--
-- shortcut: regex URL hanya membedakan path lokal ("/...") dari https. Host
-- bucket galeri tidak bisa dicek di DB karena env tidak dikenal; validasi itu
-- ada di zod (lib/supabase/schemas.ts).
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. Tabel konten
-- ---------------------------------------------------------------------------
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

-- Urutan tampil publik.
create index service_offerings_public_idx
  on public.service_offerings (kind, sort_order);

create index gallery_items_public_idx
  on public.gallery_items (sort_order)
  where is_active;

drop trigger if exists site_hero_set_updated_at on public.site_hero;
create trigger site_hero_set_updated_at
before update on public.site_hero
for each row execute function public.set_updated_at();

drop trigger if exists service_offerings_set_updated_at on public.service_offerings;
create trigger service_offerings_set_updated_at
before update on public.service_offerings
for each row execute function public.set_updated_at();

drop trigger if exists gallery_items_set_updated_at on public.gallery_items;
create trigger gallery_items_set_updated_at
before update on public.gallery_items
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. RLS
-- ---------------------------------------------------------------------------
alter table public.site_hero enable row level security;
alter table public.service_offerings enable row level security;
alter table public.gallery_items enable row level security;

-- Halaman publik membaca lewat loader dengan service role, bukan anon.
revoke all on public.site_hero from anon;
revoke all on public.service_offerings from anon;
revoke all on public.gallery_items from anon;

grant select, insert, update, delete on public.site_hero to authenticated;
grant select, insert, update, delete on public.service_offerings to authenticated;
grant select, insert, update, delete on public.gallery_items to authenticated;

drop policy if exists site_hero_select_staff on public.site_hero;
create policy site_hero_select_staff
on public.site_hero
for select
to authenticated
using (public.has_permission('content', 'view'));

drop policy if exists site_hero_insert_staff on public.site_hero;
create policy site_hero_insert_staff
on public.site_hero
for insert
to authenticated
with check (public.has_permission('content', 'manage'));

drop policy if exists site_hero_update_staff on public.site_hero;
create policy site_hero_update_staff
on public.site_hero
for update
to authenticated
using (public.has_permission('content', 'manage'))
with check (public.has_permission('content', 'manage'));

drop policy if exists site_hero_delete_staff on public.site_hero;
create policy site_hero_delete_staff
on public.site_hero
for delete
to authenticated
using (public.has_permission('content', 'delete'));

drop policy if exists service_offerings_select_staff on public.service_offerings;
create policy service_offerings_select_staff
on public.service_offerings
for select
to authenticated
using (public.has_permission('content', 'view'));

drop policy if exists service_offerings_insert_staff on public.service_offerings;
create policy service_offerings_insert_staff
on public.service_offerings
for insert
to authenticated
with check (public.has_permission('content', 'manage'));

drop policy if exists service_offerings_update_staff on public.service_offerings;
create policy service_offerings_update_staff
on public.service_offerings
for update
to authenticated
using (public.has_permission('content', 'manage'))
with check (public.has_permission('content', 'manage'));

drop policy if exists service_offerings_delete_staff on public.service_offerings;
create policy service_offerings_delete_staff
on public.service_offerings
for delete
to authenticated
using (public.has_permission('content', 'delete'));

drop policy if exists gallery_items_select_staff on public.gallery_items;
create policy gallery_items_select_staff
on public.gallery_items
for select
to authenticated
using (public.has_permission('content', 'view'));

drop policy if exists gallery_items_insert_staff on public.gallery_items;
create policy gallery_items_insert_staff
on public.gallery_items
for insert
to authenticated
with check (public.has_permission('content', 'manage'));

drop policy if exists gallery_items_update_staff on public.gallery_items;
create policy gallery_items_update_staff
on public.gallery_items
for update
to authenticated
using (public.has_permission('content', 'manage'))
with check (public.has_permission('content', 'manage'));

drop policy if exists gallery_items_delete_staff on public.gallery_items;
create policy gallery_items_delete_staff
on public.gallery_items
for delete
to authenticated
using (public.has_permission('content', 'delete'));

-- ---------------------------------------------------------------------------
-- 3. Bucket galeri (publik)
-- ---------------------------------------------------------------------------
-- Publik disengaja: foto galeri memang tampil ke pengunjung dan harus bisa
-- dioptimasi next/image. Unggah/hapus lewat Route Handler dengan service role
-- setelah cek sesi & izin, jadi tidak ada policy tulis untuk staf di sini.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Modul izin "content"
-- ---------------------------------------------------------------------------
alter table public.staff_permissions
  drop constraint if exists staff_permissions_module_check;
alter table public.staff_permissions
  add constraint staff_permissions_module_check
  check (module in (
    'dashboard', 'orders', 'customers', 'devices',
    'invoices', 'spareparts', 'warranties', 'testimonials',
    'bookings', 'rates', 'content'
  ));

insert into public.staff_permissions (
  profile_id, module, can_view, can_manage, can_delete, can_view_cost
)
select p.id, 'content', true, true, false, false
from public.profiles p
where p.role = 'admin'
  and p.is_active
on conflict (profile_id, module) do nothing;

-- ---------------------------------------------------------------------------
-- 5. Seed konten yang saat ini tampil di situs
-- ---------------------------------------------------------------------------
insert into public.site_hero (
  id, eyebrow, title, subtitle, badge_1, badge_2, badge_3, image_url, image_alt
)
values (
  true,
  'Servis perangkat · Pulo Gebang, Jakarta Timur',
  'Servis HP, Laptop, PC & Printer',
  'Perbaikan, perawatan, dan pemulihan data dengan teknisi berpengalaman. Perangkat diperiksa dulu, biaya disepakati, baru dikerjakan.',
  'Diagnosa gratis',
  'Harga disepakati dulu',
  'Garansi Panjang',
  '/images/hero-devices.jpg',
  'Laptop, handphone, PC, dan printer yang kami servis'
)
on conflict (id) do nothing;

insert into public.service_offerings (
  kind, slug, title, description, href, image_url, image_alt, sort_order
)
values
  -- Kartu "Layanan utama" di beranda.
  ('utama', 'hp', 'Servis HP',
   'Layar, baterai, konektor, sampai perbaikan board.', '/layanan#hp',
   null, null, 10),
  ('utama', 'laptop', 'Servis Laptop',
   'Layar, keyboard, engsel, upgrade RAM dan SSD.', '/layanan#laptop',
   null, null, 20),
  ('utama', 'pc', 'Servis PC',
   'Tidak menyala, panas berlebih, rakit, dan upgrade.', '/layanan#pc',
   null, null, 30),
  ('utama', 'printer', 'Servis Printer',
   'Head bergaris, kertas macet, tinta, dan board.', '/layanan#printer',
   null, null, 40),

  -- Tautan "layanan tambahan" di bawah kartu utama.
  ('tambahan', 'pemulihan-data', 'Pemulihan data', null, '/layanan',
   null, null, 10),
  ('tambahan', 'jaringan', 'Jaringan & network', null, '/kontak',
   null, null, 20),
  ('tambahan', 'maintenance', 'Maintenance & upgrade', null, '/layanan',
   null, null, 30),
  ('tambahan', 'it-support', 'IT support kantor', null, '/kontak',
   null, null, 40),

  -- Blok per perangkat di /layanan.
  ('detail', 'hp', 'Servis HP',
   'Dari layar pecah sampai ponsel yang tidak mau menyala setelah kena air. Pengerjaan board dikerjakan di tempat, bukan dikirim ke pihak ketiga.',
   null, '/images/repair-lab.webp',
   'Teknisi membuka cangkang ponsel dengan alat presisi di meja kerja', 10),
  ('detail', 'laptop', 'Servis Laptop',
   'Laptop lambat, layar bergaris, engsel patah, atau mati total. Kami cek dulu apakah perbaikannya masih sepadan dengan harga perangkat.',
   null, '/images/laptop-repair-tall.webp',
   'Bagian dalam laptop terbuka memperlihatkan baterai, kipas, dan slot memori', 20),
  ('detail', 'pc', 'Servis PC',
   'PC rakitan yang tidak menyala, panas berlebih, atau butuh upgrade. Untuk rakit baru, kami bantu pilih part sesuai budget dan kebutuhan.',
   null, '/images/motherboard-6.webp',
   'Motherboard komputer dengan soket prosesor dan slot memori terlihat dari dekat', 30),
  ('detail', 'printer', 'Servis Printer',
   'Cetakan bergaris, kertas macet, tinta tidak keluar, atau printer yang tidak terdeteksi. Kami tangani inkjet, laser, dan multifungsi.',
   null, '/images/printer-repair.webp',
   'Teknisi memeriksa bagian dalam printer yang sudah dibuka', 40)
on conflict (kind, slug) do nothing;

-- gallery_items tidak punya kunci unik alami (judul kasus boleh sama), jadi
-- seed hanya jalan saat tabel kosong: migrasi tetap idempoten dan isi buatan
-- owner tidak pernah ditimpa atau digandakan.
insert into public.gallery_items (
  device, device_model, title, complaint, solution, duration,
  before_url, before_alt, after_url, after_alt, sort_order
)
select
  seed.device, seed.device_model, seed.title, seed.complaint, seed.solution,
  seed.duration, seed.before_url, seed.before_alt, seed.after_url,
  seed.after_alt, seed.sort_order
from (values
  ('laptop', 'Asus ROG Strix G15', 'Pembersihan Thermal Paste & Fan Macet',
   'Laptop mati mendadak saat rendering video, suhu CPU menembus 98°C dan kipas bising berderit.',
   'Pembersihan kerak debu exhaust, penggantian pasta thermal grizzly, dan pelumasan bearing kipas pendingin.',
   '2 jam',
   '/images/laptop-repair-tall.webp',
   'Kondisi exhaust dan pendingin laptop kotor tertutup kerak debu tebal',
   '/images/laptop-repair-wide.webp',
   'Komponen pendingin laptop bersih setelah dibersihkan dan pasta thermal baru', 10),
  ('hp', 'Samsung Galaxy A54 5G', 'Penggantian Layar & Touchscreen Retak',
   'Layar retak seribu akibat jatuh dari motor, sentuhan ghost touch dan garis hijau vertikal.',
   'Pemasangan panel OLED original baru, kalibrasi sensor sentuh, dan pemasangan pelindung hydrogel presisi.',
   '90 menit',
   '/images/hero-devices.jpg',
   'Layar smartphone retak parah dengan garis artefak sebelum diservis',
   '/images/repair-lab.webp',
   'Layar smartphone kembali mulus dan menyala tajam setelah diganti panel baru', 20),
  ('pc', 'Custom PC Ryzen 5 / B450M', 'Restorasi Motherboard Korosi Lembap',
   'PC tidak menyala sama sekali (no power), lampu indikator mati setelah lama disimpan di ruangan lembap.',
   'Pembersihan jalur korosi ultrasonic, penggantian kapasitor SMD bocor, dan pelapisan isolator protektif.',
   '1 hari',
   '/images/motherboard-6.webp',
   'Jalur motherboard kotor oleh oksidasi dan jamur korosi',
   '/images/motherboard-11.webp',
   'Jalur motherboard bersih mengilap setelah restorasi komponen', 30),
  ('printer', 'Epson EcoTank L3210', 'Perbaikan Paper Jam & Roller Haus',
   'Kertas selalu tersangkut (paper jam) saat menarik kertas kedua, lampu indikator merah berkedip.',
   'Penggantian pickup roller karet aus, pembersihan sensor kertas optik, dan realignment tray penarik.',
   '1 jam',
   '/images/printer-repair.webp',
   'Mekanisme penarik kertas printer macet berdebu tinta kering',
   '/images/repair-lab.webp',
   'Mekanisme printer berfungsi lancar menarik kertas tanpa macet', 40)
) as seed (
  device, device_model, title, complaint, solution, duration,
  before_url, before_alt, after_url, after_alt, sort_order
)
where not exists (select 1 from public.gallery_items);

notify pgrst, 'reload schema';

commit;
