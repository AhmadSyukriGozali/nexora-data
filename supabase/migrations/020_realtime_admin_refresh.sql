-- =============================================================================
-- Nexora Data — 020: realtime refresh dashboard admin
-- Jalankan SETELAH 019_order_cancel_requests.sql.
--
-- Halaman admin (server component) mendengarkan perubahan dua tabel ini lalu
-- memanggil router.refresh(). RLS tetap berlaku untuk event realtime.
-- =============================================================================

begin;

do $$
begin
  if not exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) then
    create publication supabase_realtime;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'service_orders'
  ) then
    alter publication supabase_realtime add table public.service_orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'service_bookings'
  ) then
    alter publication supabase_realtime add table public.service_bookings;
  end if;
end $$;

notify pgrst, 'reload schema';

commit;
