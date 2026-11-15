-- =============================================================================
-- Nexora Data — Tahap 16: integritas laporan
-- Jalankan SETELAH 015_service_bookings.sql.
--
-- 1. Modal sparepart dikunci saat item invoice dibuat (snapshot), bukan
--    dihitung ulang dari harga modal yang berlaku sekarang.
-- 2. Konversi booking → tiket dalam satu transaksi, agar dua staf yang
--    mengonversi bersamaan tidak menghasilkan dua order.
-- 3. Indeks untuk filter laporan bulanan.
-- =============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. Snapshot modal per item invoice
-- ---------------------------------------------------------------------------
alter table public.invoice_items
  add column if not exists unit_cost bigint;

alter table public.invoice_items
  drop constraint if exists invoice_items_unit_cost_non_negative;
alter table public.invoice_items
  add constraint invoice_items_unit_cost_non_negative
  check (unit_cost is null or unit_cost >= 0);

-- Baris lama sengaja dibiarkan NULL: modal historis tidak bisa direkonstruksi
-- dari harga saat ini, dan angka karangan lebih buruk daripada data kosong.
create or replace function public.set_invoice_item_cost()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    if new.sparepart_id is null then
      new.unit_cost := 0;
    else
      select sc.cost_price
      into new.unit_cost
      from public.sparepart_costs sc
      where sc.sparepart_id = new.sparepart_id;
    end if;
  elsif new.sparepart_id is distinct from old.sparepart_id then
    if new.sparepart_id is null then
      new.unit_cost := 0;
    else
      select sc.cost_price
      into new.unit_cost
      from public.sparepart_costs sc
      where sc.sparepart_id = new.sparepart_id;
    end if;
  end if;

  return new;
end;
$$;

-- Fungsi trigger tidak perlu dieksekusi langsung oleh klien.
revoke all on function public.set_invoice_item_cost() from public;

drop trigger if exists invoice_items_set_cost on public.invoice_items;
create trigger invoice_items_set_cost
before insert or update on public.invoice_items
for each row execute function public.set_invoice_item_cost();

-- ---------------------------------------------------------------------------
-- 2. Konversi booking dalam satu transaksi
-- ---------------------------------------------------------------------------
create or replace function public.convert_booking(p_booking_id uuid)
returns table (order_id uuid, ticket_number text)
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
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

-- ---------------------------------------------------------------------------
-- 3. Indeks filter laporan bulanan
-- ---------------------------------------------------------------------------
create index if not exists invoices_issued_at_idx
  on public.invoices (issued_at desc);

create index if not exists payments_paid_at_idx
  on public.payments (paid_at desc);

create index if not exists service_orders_completed_at_idx
  on public.service_orders (completed_at desc)
  where completed_at is not null;

commit;
