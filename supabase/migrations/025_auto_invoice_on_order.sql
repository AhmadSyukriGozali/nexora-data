-- Invoice draft dibuat otomatis setiap kali order servis baru masuk.
-- Menutup semua jalur pembuatan order: API POST /admin/orders dan RPC convert_booking.

create or replace function public.create_invoice_for_order()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.invoices (order_id, status, created_by)
  values (new.id, 'draft', auth.uid())
  on conflict (order_id) do nothing;
  return new;
end;
$$;

drop trigger if exists service_orders_auto_invoice on public.service_orders;
create trigger service_orders_auto_invoice
after insert on public.service_orders
for each row execute function public.create_invoice_for_order();

revoke all on function public.create_invoice_for_order() from public, anon, authenticated;