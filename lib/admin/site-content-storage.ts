import { GALLERY_BUCKET, galleryObjectPath } from "@/lib/site-content";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Hapus objek galeri hanya bila URL-nya tidak dipakai hero, layanan, atau
 * galeri lain. Query gagal = objek dibiarkan (lebih baik yatim daripada
 * menghapus foto yang masih tampil).
 */
export async function deleteUnusedGalleryImage(url: string | null): Promise<void> {
  if (!url) return;
  const path = galleryObjectPath(url);
  if (!path) return;

  const supabase = await createSupabaseServerClient();
  const [gallery, hero, services] = await Promise.all([
    supabase.from("gallery_items").select("before_url, after_url"),
    supabase.from("site_hero").select("image_url"),
    supabase.from("service_offerings").select("image_url"),
  ]);

  if (gallery.error || hero.error || services.error) {
    console.error(
      "cek pemakaian gambar gagal:",
      gallery.error ?? hero.error ?? services.error,
    );
    return;
  }

  const used =
    (gallery.data ?? []).some(
      (row) => row.before_url === url || row.after_url === url,
    ) ||
    (hero.data ?? []).some((row) => row.image_url === url) ||
    (services.data ?? []).some((row) => row.image_url === url);

  if (used) return;

  // Bucket publik tidak punya policy staf; hapus memakai service role setelah
  // route memeriksa sesi dan izin.
  const { error } = await createSupabaseAdminClient()
    .storage.from(GALLERY_BUCKET)
    .remove([path]);

  if (error) console.error("hapus gambar galeri gagal:", error);
}
