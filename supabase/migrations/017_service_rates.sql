-- =============================================================================
-- Nexora Data — Tahap 17: tarif layanan & persetujuan owner
-- Jalankan SETELAH 016_report_integrity.sql.
--
-- Tarif publik dipindah dari lib/content.ts ke database. Admin mengusulkan
-- perubahan lewat aplikasi; owner menyetujui. Perubahan owner langsung berlaku.
-- Harga disimpan sebagai teks tampilan (mis. "Rp200 rb – Rp1,2 jt") supaya
-- salinan tarif yang sudah dipakai pelanggan tidak berubah saat migrasi.
--
-- shortcut: rentang harga tidak divalidasi sebagai angka, hanya panjang teks.
-- Validasi min/max bisa ditambahkan saat tarif perlu dihitung otomatis.
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. Tabel tarif dan pengajuan
-- ---------------------------------------------------------------------------
create table public.service_rates (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('keluhan', 'tabel')),
  device_type text not null check (device_type in ('hp', 'laptop', 'pc', 'printer')),
  label text not null check (char_length(btrim(label)) between 1 and 120),
  price_label text not null check (char_length(btrim(price_label)) between 1 and 60),
  detail text check (detail is null or char_length(detail) <= 400),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_rates_unique unique (kind, device_type, label)
);

create index service_rates_public_idx
  on public.service_rates (kind, device_type, sort_order)
  where is_active;

drop trigger if exists service_rates_set_updated_at on public.service_rates;
create trigger service_rates_set_updated_at
before update on public.service_rates
for each row execute function public.set_updated_at();

create table public.rate_proposals (
  id uuid primary key default gen_random_uuid(),
  rate_id uuid references public.service_rates (id) on delete set null,
  kind text not null check (kind in ('keluhan', 'tabel')),
  device_type text not null check (device_type in ('hp', 'laptop', 'pc', 'printer')),
  label text not null check (char_length(btrim(label)) between 1 and 120),
  price_label text not null check (char_length(btrim(price_label)) between 1 and 60),
  detail text check (detail is null or char_length(detail) <= 400),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  status text not null default 'menunggu'
    check (status in ('menunggu', 'disetujui', 'ditolak')),
  requested_by uuid references public.profiles (id) on delete set null,
  reviewed_by uuid references public.profiles (id) on delete set null,
  review_note text check (review_note is null or char_length(review_note) <= 300),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- Satu tarif hanya boleh punya satu pengajuan yang belum diproses.
create unique index rate_proposals_pending_unique
  on public.rate_proposals (rate_id)
  where status = 'menunggu' and rate_id is not null;

create index rate_proposals_status_idx
  on public.rate_proposals (status, created_at desc);

-- ---------------------------------------------------------------------------
-- 2. RLS
-- ---------------------------------------------------------------------------
alter table public.service_rates enable row level security;
alter table public.rate_proposals enable row level security;

revoke all on public.service_rates from anon;
revoke all on public.rate_proposals from anon;
grant select on public.service_rates to authenticated;
grant select, insert, update on public.rate_proposals to authenticated;

drop policy if exists service_rates_select_staff on public.service_rates;
create policy service_rates_select_staff
on public.service_rates
for select
to authenticated
using (public.has_permission('rates', 'view'));

-- Pengajuan boleh dibaca staf yang punya akses tarif.
drop policy if exists rate_proposals_select_staff on public.rate_proposals;
create policy rate_proposals_select_staff
on public.rate_proposals
for select
to authenticated
using (public.has_permission('rates', 'view'));

-- Staf dengan izin manage boleh mengusulkan; hanya sebagai dirinya sendiri.
drop policy if exists rate_proposals_insert_staff on public.rate_proposals;
create policy rate_proposals_insert_staff
on public.rate_proposals
for insert
to authenticated
with check (
  public.has_permission('rates', 'manage')
  and requested_by = auth.uid()
  and status = 'menunggu'
);

-- Hanya owner yang boleh mengubah status pengajuan.
drop policy if exists rate_proposals_update_owner on public.rate_proposals;
create policy rate_proposals_update_owner
on public.rate_proposals
for update
to authenticated
using (public.is_owner())
with check (public.is_owner());

-- service_rates tidak punya policy insert/update/delete: satu-satunya jalan
-- menulis adalah fungsi transaksi di bawah (owner saja).

-- ---------------------------------------------------------------------------
-- 3. Fungsi transaksi
-- ---------------------------------------------------------------------------
create or replace function public.approve_rate_proposal(p_proposal_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_proposal public.rate_proposals%rowtype;
  v_rate_id uuid;
begin
  if not public.is_owner() then
    raise exception 'Hanya owner yang boleh menyetujui tarif.' using errcode = '42501';
  end if;

  select *
  into v_proposal
  from public.rate_proposals
  where id = p_proposal_id
  for update;

  if not found then
    raise exception 'Pengajuan tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_proposal.status <> 'menunggu' then
    raise exception 'Pengajuan ini sudah diproses.' using errcode = 'P0001';
  end if;

  begin
    if v_proposal.rate_id is null then
      insert into public.service_rates (
        kind, device_type, label, price_label, detail, sort_order, is_active
      )
      values (
        v_proposal.kind,
        v_proposal.device_type,
        v_proposal.label,
        v_proposal.price_label,
        v_proposal.detail,
        v_proposal.sort_order,
        v_proposal.is_active
      )
      returning id into v_rate_id;
    else
      update public.service_rates
      set kind = v_proposal.kind,
          device_type = v_proposal.device_type,
          label = v_proposal.label,
          price_label = v_proposal.price_label,
          detail = v_proposal.detail,
          sort_order = v_proposal.sort_order,
          is_active = v_proposal.is_active
      where id = v_proposal.rate_id
      returning id into v_rate_id;

      if v_rate_id is null then
        raise exception 'Tarif sudah tidak ada.' using errcode = 'P0002';
      end if;
    end if;

    update public.rate_proposals
    set rate_id = v_rate_id,
        status = 'disetujui',
        reviewed_by = auth.uid(),
        reviewed_at = now()
    where id = p_proposal_id;
  exception
    when unique_violation then
      raise exception 'Label tarif untuk perangkat ini sudah dipakai.'
        using errcode = 'P0001';
  end;

  return v_rate_id;
end;
$$;

-- Mengajukan perubahan (staf) sekaligus menerapkannya bila yang mengajukan
-- owner. Satu transaksi, supaya tidak ada pengajuan yatim saat penerapan gagal.
create or replace function public.submit_rate_change(
  p_kind text,
  p_device_type text,
  p_label text,
  p_price_label text,
  p_detail text default null,
  p_sort_order integer default 0,
  p_is_active boolean default true,
  p_rate_id uuid default null
)
returns table (proposal_id uuid, rate_id uuid, applied boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_proposal_id uuid;
  v_rate_id uuid;
  v_applied boolean := false;
begin
  if not (public.is_owner() or public.has_permission('rates', 'manage')) then
    raise exception 'Anda tidak punya akses mengubah tarif.' using errcode = '42501';
  end if;

  -- Tolak lebih awal bila label sudah dipakai tarif lain.
  if exists (
    select 1
    from public.service_rates r
    where r.kind = p_kind
      and r.device_type = p_device_type
      and r.label = btrim(p_label)
      and (p_rate_id is null or r.id <> p_rate_id)
  ) then
    raise exception 'Label tarif untuk perangkat ini sudah dipakai.'
      using errcode = 'P0001';
  end if;

  insert into public.rate_proposals (
    rate_id, kind, device_type, label, price_label,
    detail, sort_order, is_active, requested_by
  )
  values (
    p_rate_id, p_kind, p_device_type, btrim(p_label), btrim(p_price_label),
    nullif(btrim(coalesce(p_detail, '')), ''), p_sort_order, p_is_active,
    auth.uid()
  )
  returning id into v_proposal_id;

  if public.is_owner() then
    select public.approve_rate_proposal(v_proposal_id) into v_rate_id;
    v_applied := true;
  end if;

  return query select v_proposal_id, v_rate_id, v_applied;
exception
  when unique_violation then
    raise exception 'Sudah ada pengajuan menunggu untuk tarif ini.'
      using errcode = 'P0001';
end;
$$;

revoke all on function public.approve_rate_proposal(uuid) from public;
revoke all on function public.submit_rate_change(
  text, text, text, text, text, integer, boolean, uuid
) from public;
grant execute on function public.approve_rate_proposal(uuid) to authenticated;
grant execute on function public.submit_rate_change(
  text, text, text, text, text, integer, boolean, uuid
) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Modul izin "rates"
-- ---------------------------------------------------------------------------
alter table public.staff_permissions
  drop constraint if exists staff_permissions_module_check;
alter table public.staff_permissions
  add constraint staff_permissions_module_check
  check (module in (
    'dashboard', 'orders', 'customers', 'devices',
    'invoices', 'spareparts', 'warranties', 'testimonials',
    'bookings', 'rates'
  ));

insert into public.staff_permissions (
  profile_id, module, can_view, can_manage, can_delete, can_view_cost
)
select p.id, 'rates', true, true, false, false
from public.profiles p
where p.role = 'admin'
  and p.is_active
on conflict (profile_id, module) do nothing;

-- ---------------------------------------------------------------------------
-- 5. Seed tarif yang saat ini tampil di situs
-- ---------------------------------------------------------------------------
insert into public.service_rates (
  kind, device_type, label, price_label, detail, sort_order
)
values
  -- Estimasi keluhan per perangkat.
  ('keluhan', 'hp', 'Layar pecah atau blank', 'Rp200 rb – Rp1,2 jt',
   'Tergantung tipe panel dan apakah touchscreen ikut diganti.', 10),
  ('keluhan', 'hp', 'Baterai cepat habis', 'Rp150 rb – Rp450 rb',
   'Baterai pengganti berkapasitas setara, dites pemakaian 30 menit.', 20),
  ('keluhan', 'hp', 'Tidak mau mengisi daya', 'Rp100 rb – Rp350 rb',
   'Dari konektor, flex, sampai IC charger di board.', 30),
  ('keluhan', 'hp', 'Kena air atau mati total', 'Rp150 rb – Rp500 rb',
   'Cuci board dan pengecekan jalur yang terkena korosi.', 40),
  ('keluhan', 'hp', 'Kamera atau sensor', 'Rp200 rb – Rp600 rb',
   'Kamera depan, belakang, dan modul yang terhubung dengannya.', 50),
  ('keluhan', 'hp', 'Bootloop atau software', 'Rp100 rb – Rp250 rb',
   'Instalasi ulang, pemulihan data, dan cek kesehatan hardware.', 60),

  ('keluhan', 'laptop', 'Layar pecah atau bergaris', 'Rp700 rb – Rp2 jt',
   'Panel 11–15 inci; harga ikut ukuran dan tipe panel.', 10),
  ('keluhan', 'laptop', 'Baterai drop', 'Rp300 rb – Rp800 rb',
   'Baterai baru, dites sampai indikator pengisian normal.', 20),
  ('keluhan', 'laptop', 'Keyboard tidak berfungsi', 'Rp250 rb – Rp700 rb',
   'Ganti keyboard atau perbaikan jalur pada board.', 30),
  ('keluhan', 'laptop', 'Upgrade RAM & SSD', 'Rp250 rb – Rp900 rb',
   'Termasuk cloning data dari drive lama ke drive baru.', 40),
  ('keluhan', 'laptop', 'Mati total atau kena air', 'Rp500 rb – Rp2,5 jt',
   'Diagnosa motherboard dan perbaikan komponen yang rusak.', 50),
  ('keluhan', 'laptop', 'Engsel atau casing patah', 'Rp250 rb – Rp700 rb',
   'Perbaikan rangka dan pemasangan ulang seluruh komponen.', 60),

  ('keluhan', 'pc', 'Tidak mau menyala', 'Rp150 rb – Rp500 rb',
   'Cek PSU, RAM, dan jalur power secara berurutan.', 10),
  ('keluhan', 'pc', 'Bersih debu & repasta', 'Rp150 rb – Rp300 rb',
   'Untuk PC dan laptop, termasuk pengecekan suhu setelahnya.', 20),
  ('keluhan', 'pc', 'Upgrade RAM & SSD', 'Rp250 rb – Rp1,2 jt',
   'Termasuk instalasi dan cloning sistem operasi.', 30),
  ('keluhan', 'pc', 'Ganti PSU atau casing', 'Rp300 rb – Rp900 rb',
   'Part disesuaikan dengan kebutuhan daya dan ukuran board.', 40),
  ('keluhan', 'pc', 'Rakit PC baru', 'Rp200 rb – Rp750 rb',
   'Jasa rakit, instalasi sistem, dan tes beban sebelum diserahkan.', 50),
  ('keluhan', 'pc', 'Recovery data', 'Rp300 rb – Rp1,5 jt',
   'Tergantung kondisi drive dan jumlah data yang diselamatkan.', 60),

  ('keluhan', 'printer', 'Hasil cetak bergaris atau pudar', 'Rp100 rb – Rp300 rb',
   'Head cleaning sampai flushing; bila head rusak, penggantian dibahas terpisah.', 10),
  ('keluhan', 'printer', 'Kertas macet atau tidak tertarik', 'Rp100 rb – Rp300 rb',
   'Roller, paper feed, dan sensor kertas dibersihkan atau diganti.', 20),
  ('keluhan', 'printer', 'Printer tidak terdeteksi', 'Rp100 rb – Rp300 rb',
   'Cek kabel, port, driver, dan koneksi Wi-Fi sebelum menyentuh hardware.', 30),
  ('keluhan', 'printer', 'Isi tinta atau refill toner', 'Rp50 rb – Rp250 rb',
   'Jasa isi dan bersih-bersih; harga tinta atau toner dihitung terpisah.', 40),
  ('keluhan', 'printer', 'Reset waste ink pad', 'Rp100 rb – Rp300 rb',
   'Reset counter dan ganti pad bila sudah jenuh, supaya tidak bocor.', 50),
  ('keluhan', 'printer', 'Ganti print head', 'Rp400 rb – Rp1,5 jt',
   'Part original atau OEM, dites nozzle check sebelum diserahkan.', 60),
  ('keluhan', 'printer', 'Mati total atau board', 'Rp300 rb – Rp2 jt',
   'Adaptor/PSU diperiksa dulu; penggantian mainboard dikonfirmasi sebelum dikerjakan.', 70),

  -- Tabel tarif ringkas. Sel yang tidak punya baris akan tampil sebagai "—".
  ('tabel', 'hp', 'Ganti layar', '350 rb – 1,2 jt', null, 10),
  ('tabel', 'laptop', 'Ganti layar', '700 rb – 2 jt', null, 10),
  ('tabel', 'pc', 'Ganti layar', '600 rb – 1,8 jt', null, 10),

  ('tabel', 'hp', 'Ganti baterai', '150 – 450 rb', null, 20),
  ('tabel', 'laptop', 'Ganti baterai', '300 – 800 rb', null, 20),

  ('tabel', 'hp', 'Servis kena air', '150 – 500 rb', null, 30),
  ('tabel', 'laptop', 'Servis kena air', '500 rb – 2 jt', null, 30),
  ('tabel', 'pc', 'Servis kena air', '300 – 800 rb', null, 30),

  ('tabel', 'hp', 'Upgrade RAM & SSD', '250 – 700 rb', null, 40),
  ('tabel', 'laptop', 'Upgrade RAM & SSD', '250 – 900 rb', null, 40),
  ('tabel', 'pc', 'Upgrade RAM & SSD', '250 rb – 1,2 jt', null, 40),

  ('tabel', 'hp', 'Bersih debu & repasta', '100 – 200 rb', null, 50),
  ('tabel', 'laptop', 'Bersih debu & repasta', '150 – 300 rb', null, 50),
  ('tabel', 'pc', 'Bersih debu & repasta', '150 – 300 rb', null, 50),
  ('tabel', 'printer', 'Bersih debu & repasta', '100 – 300 rb', null, 50),

  ('tabel', 'hp', 'Recovery data', '300 rb – 1,5 jt', null, 60),
  ('tabel', 'laptop', 'Recovery data', '300 rb – 1,5 jt', null, 60),
  ('tabel', 'pc', 'Recovery data', '300 rb – 1,5 jt', null, 60),

  ('tabel', 'printer', 'Servis head & flushing', '75 – 450 rb', null, 70),
  ('tabel', 'printer', 'Kertas macet', '100 – 300 rb', null, 80),
  ('tabel', 'printer', 'Isi tinta / toner', '50 – 250 rb', null, 90),
  ('tabel', 'printer', 'Ganti print head / board', '400 rb – 2 jt', null, 100)
on conflict (kind, device_type, label) do nothing;

commit;
