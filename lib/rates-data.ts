import { cacheLife, cacheTag } from "next/cache";

import { estimates as staticEstimates, priceRows as staticPriceRows } from "@/lib/content";
import { composePublicRates, type PublicRates, type RateRow } from "@/lib/rates";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Tarif publik dibaca lewat service role agar halaman tidak bergantung pada
 * sesi. Cache diberi tag "rates"; route approval memanggil revalidateTag
 * sehingga perubahan owner tampil tanpa deploy.
 *
 * Kegagalan query dikembalikan sebagai null (bukan throw): dengan
 * cacheComponents, error di dalam "use cache" menggagalkan prerender walaupun
 * pemanggil menangkapnya. Masa cache dibuat pendek supaya pemulihan cepat.
 */
async function loadRateRows(): Promise<RateRow[] | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("rates");

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("service_rates")
      .select(
        "kind, device_type, label, price_label, detail, sort_order, is_active",
      )
      .eq("is_active", true)
      .order("kind")
      .order("device_type")
      .order("sort_order");

    if (error) {
      console.error("tarif publik:", error);
      return null;
    }

    return (data ?? []) as RateRow[];
  } catch (error) {
    console.error("tarif publik:", error);
    return null;
  }
}

export async function getPublicRates(): Promise<PublicRates> {
  const rows = await loadRateRows();

  if (!rows || rows.length === 0) {
    return {
      estimates: staticEstimates,
      priceRows: staticPriceRows.map((row) => ({ ...row })),
    };
  }

  return composePublicRates(rows);
}
