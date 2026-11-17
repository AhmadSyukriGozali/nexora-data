-- =============================================================================
-- Nexora Data — 019: pengajuan pembatalan order oleh admin/teknisi
-- Jalankan SETELAH 018_site_content.sql.
--
-- Status order tidak berubah saat pengajuan dibuat. Owner tetap satu-satunya
-- yang boleh memindahkan status ke `batal` (trigger 005). Penolakan cukup
-- mengosongkan kolom pengajuan.
-- =============================================================================

begin;

alter table public.service_orders
  add column if not exists cancel_requested_at timestamptz,
  add column if not exists cancel_requested_by uuid
    references public.profiles (id) on delete set null,
  add column if not exists cancel_request_reason text;

alter table public.service_orders
  drop constraint if exists service_orders_cancel_request_chk;

alter table public.service_orders
  add constraint service_orders_cancel_request_chk check (
    (cancel_requested_at is null and cancel_request_reason is null)
    or (
      cancel_requested_at is not null
      and char_length(btrim(cancel_request_reason)) between 1 and 500
    )
  );

notify pgrst, 'reload schema';

commit;
