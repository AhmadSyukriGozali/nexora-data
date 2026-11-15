type PublicWarranty = {
  ticket_number: string;
  device_type: string | null;
  duration_days: number;
  starts_at: string;
  expires_at: string;
  terms: string | null;
  active: boolean;
};

/**
 * Pilih hanya field aman untuk cek garansi publik. Nama pelanggan, nomor HP,
 * keluhan, dan id internal sengaja tidak ikut keluar.
 */
export function toPublicWarranty(
  input: Omit<PublicWarranty, "active"> & { [key: string]: unknown },
  now: Date,
): PublicWarranty {
  return {
    ticket_number: input.ticket_number,
    device_type: input.device_type,
    duration_days: input.duration_days,
    starts_at: input.starts_at,
    expires_at: input.expires_at,
    terms: input.terms,
    active: new Date(input.expires_at).getTime() > now.getTime(),
  };
}
