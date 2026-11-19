-- =============================================================================
-- Nexora Data — Tahap 22: alur status booking, jadwal, alamat
-- Jalankan SETELAH 021_fix_convert_booking.sql.
--
-- Booking kini bergerak maju saja (baru → dikonfirmasi → dijadwalkan), wajib
-- punya tanggal saat dijadwalkan, dan metode panggil/jemput wajib beralamat.
-- =============================================================================

begin;

alter table public.service_bookings
  add column if not exists address text;

alter table public.service_bookings
  add column if not exists scheduled_at timestamptz;

alter table public.service_bookings
  drop constraint if exists service_bookings_address_length;
alter table public.service_bookings
  add constraint service_bookings_address_length
  check (address is null or char_length(btrim(address)) between 10 and 300);

alter table public.service_bookings
  drop constraint if exists service_bookings_address_required;
alter table public.service_bookings
  add constraint service_bookings_address_required
  check (
    method = 'datang'
    or (address is not null and char_length(btrim(address)) between 10 and 300)
  );

-- Booking lama yang sudah 'dijadwalkan' sebelum ada kolom tanggal tidak boleh
-- menggagalkan migrasi; constraint tetap berlaku untuk baris yang diubah.
alter table public.service_bookings
  drop constraint if exists service_bookings_scheduled_required;
alter table public.service_bookings
  add constraint service_bookings_scheduled_required
  check (status <> 'dijadwalkan' or scheduled_at is not null) not valid;

-- Transisi status booking: hanya maju, batal boleh dari status mana pun yang
-- belum final.
create or replace function public.enforce_booking_status_transition()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_allowed text[];
begin
  if new.status is not distinct from old.status then
    return new;
  end if;

  v_allowed := case old.status
    when 'baru' then array['dikonfirmasi', 'dibatalkan']
    when 'dikonfirmasi' then array['dijadwalkan', 'dibatalkan']
    when 'dijadwalkan' then array['dibatalkan']
    else array[]::text[]
  end;

  if not (new.status::text = any (v_allowed)) then
    raise exception 'TRANSISI_STATUS_TIDAK_VALID: % ke %', old.status, new.status
      using errcode = '22023';
  end if;

  if new.status = 'dijadwalkan' and new.scheduled_at is null then
    raise exception 'JADWAL_WAJIB_DIISI' using errcode = '22023';
  end if;

  return new;
end;
$$;

drop trigger if exists service_bookings_status_flow on public.service_bookings;
create trigger service_bookings_status_flow
before update of status on public.service_bookings
for each row execute function public.enforce_booking_status_transition();

-- Konversi hanya untuk booking yang sudah dikonfirmasi (atau dijadwalkan) dan
-- tidak lagi mengubah status, karena 'dijadwalkan' tidak bisa mundur.
create or replace function public.convert_booking(p_booking_id uuid)
returns table (order_id uuid, ticket_number text)
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_booking public.service_bookings%rowtype;
  v_customer_id uuid;
  v_device_id uuid;
  v_order_id uuid;
  v_ticket text;
begin
  select *
  into v_booking
  from public.service_bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_booking.order_id is not null then
    raise exception 'Booking ini sudah menjadi tiket.' using errcode = 'P0001';
  end if;
  if v_booking.status = 'dibatalkan' then
    raise exception 'Booking sudah dibatalkan.' using errcode = 'P0001';
  end if;
  if v_booking.status not in ('dikonfirmasi', 'dijadwalkan') then
    raise exception 'Booking harus dikonfirmasi dulu.' using errcode = 'P0001';
  end if;

  select c.id
  into v_customer_id
  from public.customers c
  where c.phone = v_booking.phone
  limit 1;

  if v_customer_id is null then
    insert into public.customers (full_name, phone, address)
    values (v_booking.full_name, v_booking.phone, v_booking.address)
    returning id into v_customer_id;
  elsif v_booking.address is not null then
    -- Alamat booking tidak boleh hilang; hanya isi yang masih kosong.
    update public.customers
    set address = v_booking.address
    where id = v_customer_id
      and address is null;
  end if;

  insert into public.devices (customer_id, device_type, brand, model)
  values (
    v_customer_id,
    v_booking.device_type,
    coalesce(nullif(btrim(v_booking.brand), ''), '—'),
    coalesce(v_booking.model, '')
  )
  returning id into v_device_id;

  insert into public.service_orders (customer_id, device_id, complaint)
  values (v_customer_id, v_device_id, v_booking.complaint)
  returning id, ticket_number into v_order_id, v_ticket;

  update public.service_bookings
  set order_id = v_order_id
  where id = p_booking_id;

  return query select v_order_id, v_ticket;
end;
$$;

revoke all on function public.convert_booking(uuid) from public;
grant execute on function public.convert_booking(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;
