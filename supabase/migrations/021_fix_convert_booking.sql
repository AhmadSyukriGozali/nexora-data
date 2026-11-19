-- =============================================================================
-- Nexora Data — Tahap 21: perbaiki konversi booking
-- Jalankan SETELAH 020_realtime_admin_refresh.sql.
--
-- `convert_booking` punya kolom OUT `ticket_number`, sehingga
-- `returning id, ticket_number` ambigu (SQLSTATE 42702) dan setiap konversi
-- booking gagal. Direktif di bawah menyuruh PL/pgSQL memilih kolom.
-- =============================================================================

begin;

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

  select c.id
  into v_customer_id
  from public.customers c
  where c.phone = v_booking.phone
  limit 1;

  if v_customer_id is null then
    insert into public.customers (full_name, phone)
    values (v_booking.full_name, v_booking.phone)
    returning id into v_customer_id;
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
  set order_id = v_order_id,
      status = 'dikonfirmasi'
  where id = p_booking_id;

  return query select v_order_id, v_ticket;
end;
$$;

revoke all on function public.convert_booking(uuid) from public;
grant execute on function public.convert_booking(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;
