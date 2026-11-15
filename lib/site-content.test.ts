import { Laptop, Monitor, Printer, Smartphone, Wrench } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { site } from "@/lib/site";

import {
  composeSiteContent,
  filterGalleryCases,
  galleryObjectPath,
  serviceIcon,
  staticGallery,
  staticHero,
  staticOfferings,
  validateImageUrl,
  type GalleryItemRow,
  type ServiceOfferingRow,
  type SiteHeroRow,
} from "./site-content";

const heroRow: SiteHeroRow = {
  eyebrow: "Eyebrow dari database",
  title: "Judul dari database",
  subtitle: "Subjudul dari database.",
  badge_1: "Badge satu",
  badge_2: null,
  badge_3: "Badge tiga",
  image_url: "https://contoh.test/hero.jpg",
  image_alt: "Foto hero dari database",
};

function offeringRow(
  overrides: Partial<ServiceOfferingRow> = {},
): ServiceOfferingRow {
  return {
    id: "baris-1",
    kind: "utama",
    slug: "hp",
    title: "Servis HP",
    description: null,
    href: "/layanan#hp",
    image_url: null,
    image_alt: null,
    sort_order: 10,
    is_active: true,
    ...overrides,
  };
}

function galleryRow(
  overrides: Partial<GalleryItemRow> = {},
): GalleryItemRow {
  return {
    id: "kasus-1",
    device: "hp",
    device_model: "Model Perangkat",
    title: "Judul Kasus",
    complaint: "Keluhan pelanggan.",
    solution: "Solusi teknisi.",
    duration: "1 jam",
    before_url: "/images/sebelum.webp",
    before_alt: "Kondisi sebelum diservis",
    after_url: "/images/sesudah.webp",
    after_alt: "Kondisi sesudah diservis",
    sort_order: 10,
    is_active: true,
    ...overrides,
  };
}

describe("Galeri Before-After Data Model", () => {
  it("memiliki minimal 4 kasus servis terkurasi", () => {
    expect(staticGallery.length).toBeGreaterThanOrEqual(4);
  });

  it("mencakup kategori perangkat: laptop, hp, pc, printer", () => {
    const devices = new Set(staticGallery.map((item) => item.device));
    expect(devices.has("laptop")).toBe(true);
    expect(devices.has("hp")).toBe(true);
    expect(devices.has("pc")).toBe(true);
    expect(devices.has("printer")).toBe(true);
  });

  it("setiap item memiliki data sebelum dan sesudah yang lengkap", () => {
    for (const item of staticGallery) {
      expect(item.id).toBeTruthy();
      expect(item.title).toBeTruthy();
      expect(item.deviceModel).toBeTruthy();
      expect(item.complaint).toBeTruthy();
      expect(item.solution).toBeTruthy();
      expect(item.duration).toBeTruthy();

      expect(item.before.src).toMatch(/\.(webp|jpg|png)$/);
      expect(item.before.alt).toBeTruthy();

      expect(item.after.src).toMatch(/\.(webp|jpg|png)$/);
      expect(item.after.alt).toBeTruthy();
    }
  });

  it("filterGalleryCases menyaring berdasarkan kategori perangkat", () => {
    const all = filterGalleryCases(staticGallery, "all");
    expect(all).toHaveLength(staticGallery.length);

    const laptops = filterGalleryCases(staticGallery, "laptop");
    expect(laptops.length).toBeGreaterThan(0);
    expect(laptops.every((item) => item.device === "laptop")).toBe(true);

    const printers = filterGalleryCases(staticGallery, "printer");
    expect(printers.length).toBeGreaterThan(0);
    expect(printers.every((item) => item.device === "printer")).toBe(true);
  });
});

describe("staticHero", () => {
  it("memakai salinan yang saat ini tampil, termasuk garansi dari site.ts", () => {
    expect(staticHero.eyebrow).toBe(
      "Servis perangkat · Pulo Gebang, Jakarta Timur",
    );
    expect(staticHero.title).toBe("Servis HP, Laptop, PC & Printer");
    expect(staticHero.badges).toEqual([
      "Diagnosa gratis",
      "Harga disepakati dulu",
      `Garansi ${site.guarantee}`,
    ]);
    expect(staticHero.imageUrl).toBe("/images/hero-devices.jpg");
    expect(staticHero.imageAlt).toBeTruthy();
  });
});

describe("staticOfferings", () => {
  it("memuat 12 baris: 4 utama, 4 tambahan, 4 detail", () => {
    const byKind = (kind: string) =>
      staticOfferings.filter((item) => item.kind === kind);

    expect(staticOfferings).toHaveLength(12);
    expect(byKind("utama")).toHaveLength(4);
    expect(byKind("tambahan")).toHaveLength(4);
    expect(byKind("detail")).toHaveLength(4);
  });

  it("hanya blok detail yang punya foto dan alt", () => {
    for (const item of staticOfferings) {
      if (item.kind === "detail") {
        expect(item.imageUrl).toMatch(/^\/images\//);
        expect(item.imageAlt).toBeTruthy();
      } else {
        expect(item.imageUrl).toBe("");
        expect(item.imageAlt).toBe("");
      }
    }
  });
});

describe("composeSiteContent", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("memakai fallback statis penuh saat tidak ada baris sama sekali", () => {
    expect(composeSiteContent(null, [], [])).toEqual({
      hero: staticHero,
      services: staticOfferings,
      gallery: staticGallery,
    });
  });

  it("mengosongkan galeri bila semua baris nonaktif, bukan memakai contoh statis", () => {
    const { gallery } = composeSiteContent(null, [], [
      galleryRow({ id: "kasus-1", is_active: false }),
      galleryRow({ id: "kasus-2", is_active: false }),
    ]);

    expect(gallery).toEqual([]);
  });

  it("mengosongkan layanan bila semua baris nonaktif, bukan memakai contoh statis", () => {
    const { services } = composeSiteContent(
      null,
      [
        offeringRow({ id: "baris-1", is_active: false }),
        offeringRow({ id: "baris-2", slug: "laptop", is_active: false }),
      ],
      [],
    );

    expect(services).toEqual([]);
  });

  it("memakai fallback per bagian: hero dari database, layanan tetap statis", () => {
    const content = composeSiteContent(heroRow, [], []);

    expect(content.hero).toEqual({
      eyebrow: "Eyebrow dari database",
      title: "Judul dari database",
      subtitle: "Subjudul dari database.",
      badges: ["Badge satu", "Badge tiga"],
      imageUrl: "https://contoh.test/hero.jpg",
      imageAlt: "Foto hero dari database",
    });
    expect(content.services).toEqual(staticOfferings);
    expect(content.gallery).toEqual(staticGallery);
  });

  it("memetakan null database menjadi string kosong dan mengurutkan sort_order", () => {
    const content = composeSiteContent(null, [
      offeringRow({ id: "baris-2", slug: "laptop", title: "Servis Laptop", sort_order: 20 }),
      offeringRow({ id: "baris-1", sort_order: 10 }),
      offeringRow({ id: "baris-nonaktif", slug: "pc", is_active: false }),
    ], []);

    expect(content.services).toEqual([
      {
        id: "baris-1",
        kind: "utama",
        slug: "hp",
        title: "Servis HP",
        description: "",
        href: "/layanan#hp",
        imageUrl: "",
        imageAlt: "",
        sort: 10,
      },
      {
        id: "baris-2",
        kind: "utama",
        slug: "laptop",
        title: "Servis Laptop",
        description: "",
        href: "/layanan#hp",
        imageUrl: "",
        imageAlt: "",
        sort: 20,
      },
    ]);
  });

  it("mengurutkan sort_order sama dengan judul secara abjad Indonesia", () => {
    const content = composeSiteContent(null, [
      offeringRow({ id: "b", title: "Bersih Debu", sort_order: 10 }),
      offeringRow({ id: "a", title: "Anti Air", sort_order: 10 }),
    ], []);

    expect(content.services.map((item) => item.title)).toEqual([
      "Anti Air",
      "Bersih Debu",
    ]);
  });

  it("memetakan baris galeri tanpa kolom label", () => {
    const content = composeSiteContent(null, [], [
      galleryRow({ sort_order: 20, title: "Kasus Kedua" }),
      galleryRow({ sort_order: 10, title: "Kasus Pertama" }),
    ]);

    expect(content.gallery.map((item) => item.title)).toEqual([
      "Kasus Pertama",
      "Kasus Kedua",
    ]);
    expect(content.gallery[0]).toEqual({
      id: "kasus-1",
      title: "Kasus Pertama",
      device: "hp",
      deviceModel: "Model Perangkat",
      complaint: "Keluhan pelanggan.",
      solution: "Solusi teknisi.",
      duration: "1 jam",
      before: { src: "/images/sebelum.webp", alt: "Kondisi sebelum diservis" },
      after: { src: "/images/sesudah.webp", alt: "Kondisi sesudah diservis" },
    });
  });
});

describe("validateImageUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("menerima path lokal dan menolak host asing saat env kosong", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    expect(validateImageUrl("/images/a.webp")).toBe(true);
    expect(validateImageUrl("https://evil.com/a.jpg")).toBe(false);
    expect(validateImageUrl("//evil.com/a.jpg")).toBe(false);
    expect(
      validateImageUrl(
        "https://contoh.supabase.co/storage/v1/object/public/gallery/a.webp",
      ),
    ).toBe(false);
  });

  it("menerima hanya URL publik bucket galeri milik env", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://contoh.supabase.co");

    expect(
      validateImageUrl(
        "https://contoh.supabase.co/storage/v1/object/public/gallery/a.webp",
      ),
    ).toBe(true);
    expect(
      validateImageUrl(
        "https://lain.supabase.co/storage/v1/object/public/gallery/a.webp",
      ),
    ).toBe(false);
    expect(validateImageUrl("https://evil.com/a.jpg")).toBe(false);
  });

  it("menolak URL bucket yang menyusup keluar folder galeri lewat ..", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://contoh.supabase.co");

    expect(
      validateImageUrl(
        "https://contoh.supabase.co/storage/v1/object/public/gallery/../service-photos/x.webp",
      ),
    ).toBe(false);
    expect(
      validateImageUrl(
        "https://contoh.supabase.co/storage/v1/object/public/gallery/kasus/a.webp",
      ),
    ).toBe(true);
    expect(
      validateImageUrl(
        "https://contoh.supabase.co/storage/v1/object/public/gallery/%2e%2e/service-photos/x.webp",
      ),
    ).toBe(false);
  });
});

describe("galleryObjectPath", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("mengembalikan path objek untuk URL bucket milik env", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://contoh.supabase.co");

    expect(
      galleryObjectPath(
        "https://contoh.supabase.co/storage/v1/object/public/gallery/kasus/a.webp",
      ),
    ).toBe("kasus/a.webp");
  });

  it("mengembalikan null untuk path lokal atau host asing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://contoh.supabase.co");

    expect(galleryObjectPath("/images/a.webp")).toBeNull();
    expect(
      galleryObjectPath(
        "https://lain.supabase.co/storage/v1/object/public/gallery/a.webp",
      ),
    ).toBeNull();
  });
});

describe("serviceIcon", () => {
  it("memetakan slug perangkat ke ikon, sisanya obeng", () => {
    expect(serviceIcon("hp")).toBe(Smartphone);
    expect(serviceIcon("laptop")).toBe(Laptop);
    expect(serviceIcon("pc")).toBe(Monitor);
    expect(serviceIcon("printer")).toBe(Printer);
    expect(serviceIcon("pemulihan-data")).toBe(Wrench);
  });
});
