-- =============================================================================
-- Nexora Data — Tahap 15: booking publik
-- Jalankan SETELAH 014_warranty_on_pickup.sql.
--
-- Booking adalah permintaan sebelum unit diterima; belum menjadi order servis.
-- Konversi booking → order dilakukan staf dan mengisi order_id.
-- =============================================================================

begin;

create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null,
  phone text not null,
  device_type public.device_type not null,
  brand text,
  model text,
  complaint text not null,
  method text not null check (method in ('datang', 'panggil', 'jemput')),
  status text not null default 'baru'
    check (status in ('baru', 'dikonfirmasi', 'dijadwalkan', 'dibatalkan')),
  note text,
  order_id uuid unique references public.service_orders (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_bookings_name_length
    check (char_length(btrim(full_name)) between 2 and 80),
  constraint service_bookings_phone_format
    check (phone ~ '^[0-9]{8,15}$'),
  constraint service_bookings_complaint_length
    check (char_length(btrim(complaint)) between 10 and 2000)
);

create index if not exists service_bookings_status_idx
  on public.service_bookings (status, created_at desc);

-- Referensi publik BKG-YYMM-XXX; counter terpisah dari tiket servis.
create or replace function public.set_booking_reference()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_period text := to_char(now() at time zone 'Asia/Jakarta', 'YYMM');
  v_seq bigint;
begin
  if new.reference is not null then
    return new;
  end if;

  v_seq := public.next_counter('booking:' || v_period);
  new.reference := 'BKG-' || v_period || '-' || lpad(v_seq::text, 3, '0');
  return new;
end;
$$;

drop trigger if exists service_bookings_set_reference on public.service_bookings;
create trigger service_bookings_set_reference
before insert on public.service_bookings
for each row execute function public.set_booking_reference();

drop trigger if exists service_bookings_set_updated_at on public.service_bookings;
create trigger service_bookings_set_updated_at
before update on public.service_bookings
for each row execute function public.set_updated_at();

alter table public.service_bookings enable row level security;

-- Pengunjung hanya bisa menulis lewat Route Handler (service role).
revoke all on public.service_bookings from anon;
grant select, insert, update, delete on public.service_bookings to authenticated;

drop policy if exists service_bookings_select_staff on public.service_bookings;
create policy service_bookings_select_staff
on public.service_bookings
for select
to authenticated
using (public.has_permission('bookings', 'view'));

drop policy if exists service_bookings_insert_staff on public.service_bookings;
create policy service_bookings_insert_staff
on public.service_bookings
for insert
to authenticated
with check (public.has_permission('bookings', 'manage'));

drop policy if exists service_bookings_update_staff on public.service_bookings;
create policy service_bookings_update_staff
on public.service_bookings
for update
to authenticated
using (public.has_permission('bookings', 'manage'))
with check (public.has_permission('bookings', 'manage'));

drop policy if exists service_bookings_delete_staff on public.service_bookings;
create policy service_bookings_delete_staff
on public.service_bookings
for delete
to authenticated
using (public.is_owner() or public.has_permission('bookings', 'delete'));

-- Daftarkan modul izin baru.
alter table public.staff_permissions
  drop constraint if exists staff_permissions_module_check;
alter table public.staff_permissions
  add constraint staff_permissions_module_check
  check (module in (
    'dashboard', 'orders', 'customers', 'devices',
    'invoices', 'spareparts', 'warranties', 'testimonials', 'bookings'
  ));

-- Staf admin yang sudah ada: beri akses booking, sama dengan preset
-- operasional. Owner bisa mencabutnya lewat halaman Staf.
insert into public.staff_permissions (
  profile_id, module, can_view, can_manage, can_delete, can_view_cost
)
select p.id, 'bookings', true, true, false, false
from public.profiles p
where p.role = 'admin'
  and p.is_active
on conflict (profile_id, module) do nothing;

commit;
