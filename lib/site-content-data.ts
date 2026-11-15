import { cacheLife, cacheTag } from "next/cache";

import {
  composeSiteContent,
  type GalleryItemRow,
  type ServiceOfferingRow,
  type SiteContent,
  type SiteHeroRow,
} from "@/lib/site-content";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Konten situs publik (hero, layanan, galeri) dibaca lewat service role agar
 * halaman tidak bergantung pada sesi. Cache diberi tag "site-content"; route
 * admin memanggil revalidateTag sehingga perubahan tampil tanpa deploy.
 *
 * Kegagalan query dikembalikan sebagai null (bukan throw): dengan
 * cacheComponents, error di dalam "use cache" menggagalkan prerender walaupun
 * pemanggil menangkapnya. Masa cache dibuat pendek supaya pemulihan cepat.
 */
async function loadSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-content");

  try {
    const supabase = createSupabaseAdminClient();
    const [heroResult, servicesResult, galleryResult] = await Promise.all([
      supabase
        .from("site_hero")
        .select(
          "eyebrow, title, subtitle, badge_1, badge_2, badge_3, image_url, image_alt",
        )
        .eq("id", true)
        .maybeSingle(),
      supabase
        .from("service_offerings")
        .select(
          "id, kind, slug, title, description, href, image_url, image_alt, sort_order, is_active",
        )
        .order("sort_order"),
      supabase
        .from("gallery_items")
        .select(
          "id, device, device_model, title, complaint, solution, duration, before_url, before_alt, after_url, after_alt, sort_order, is_active",
        )
        .order("sort_order"),
    ]);

    if (heroResult.error) {
      console.error("konten hero:", heroResult.error);
    }
    if (servicesResult.error) {
      console.error("konten layanan:", servicesResult.error);
    }
    if (galleryResult.error) {
      console.error("konten galeri:", galleryResult.error);
    }

    return composeSiteContent(
      heroResult.error ? null : ((heroResult.data as SiteHeroRow | null) ?? null),
      servicesResult.error
        ? []
        : ((servicesResult.data ?? []) as ServiceOfferingRow[]),
      galleryResult.error
        ? []
        : ((galleryResult.data ?? []) as GalleryItemRow[]),
    );
  } catch (error) {
    console.error("konten situs:", error);
    return composeSiteContent(null, [], []);
  }
}

export async function getSiteContent(): Promise<SiteContent> {
  return loadSiteContent();
}
