-- PPh 21 (2,5%) dipotong dari tagihan: total invoice = (subtotal - diskon) - PPh.
-- Hanya berlaku untuk invoice yang ditandai klien pemotong pajak (perusahaan/instansi).

alter table public.invoices
  add column if not exists pph21_amount bigint not null default 0,
  add column if not exists pph21_enabled boolean not null default false;

alter table public.invoices
  add constraint invoices_pph21_non_negative check (pph21_amount >= 0);

create or replace function public.set_invoice_total()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_base bigint := greatest(new.subtotal - new.discount_amount, 0);
begin
  new.pph21_amount := case
    when new.pph21_enabled then round(v_base * 0.025)::bigint
    else 0
  end;
  new.total_amount := v_base - new.pph21_amount;
  return new;
end;
$$;

-- Total dihitung trigger set_invoice_total, jadi fungsi ini cukup memperbarui
-- subtotal lalu membaca total bersih untuk menentukan status.
create or replace function public.recalc_invoice_totals()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_invoice_id uuid := coalesce(new.invoice_id, old.invoice_id);
  v_subtotal bigint;
  v_total bigint;
begin
  select coalesce(sum(line_total), 0)
  into v_subtotal
  from public.invoice_items
  where invoice_id = v_invoice_id;

  update public.invoices
  set subtotal = v_subtotal
  where id = v_invoice_id;

  select total_amount
  into v_total
  from public.invoices
  where id = v_invoice_id;

  update public.invoices
  set status = case
        when status in ('draft', 'terkirim')
             and v_total > 0
             and paid_amount >= v_total
          then 'lunas'::public.invoice_status
        when status = 'lunas'
             and paid_amount < v_total
          then 'terkirim'::public.invoice_status
        else status
      end
  where id = v_invoice_id;

  return null;
end;
$$;
