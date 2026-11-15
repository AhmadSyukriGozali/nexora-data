import { Laptop, Monitor, Printer, Smartphone, Wrench, type LucideIcon } from "lucide-react";

import { deviceOrder, type DeviceKey } from "@/lib/content";
import { site } from "@/lib/site";

/**
 * Konten situs publik: salinan statis yang dipakai sebelum migrasi 018 berisi
 * data, plus fungsi murni untuk menyusun tampilan dari baris database.
 */

export type DeviceCategory = "all" | "laptop" | "hp" | "pc" | "printer";

export type DeviceSpecific = Exclude<DeviceCategory, "all">;

export type SiteHero = {
  eyebrow: string;
  title: string;
  subtitle: string;
  badges: string[];
  imageUrl: string;
  imageAlt: string;
};

export type ServiceOffering = {
  id: string;
  kind: "utama" | "tambahan" | "detail";
  slug: string;
  title: string;
  description: string;
  href: string;
  imageUrl: string;
  imageAlt: string;
  sort: number;
};

export type BeforeAfterImage = {
  src: string;
  alt: string;
};

export type BeforeAfterItem = {
  id: string;
  title: string;
  device: DeviceSpecific;
  deviceModel: string;
  complaint: string;
  solution: string;
  duration: string;
  before: BeforeAfterImage;
  after: BeforeAfterImage;
};

export type SiteHeroRow = {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge_1: string | null;
  badge_2: string | null;
  badge_3: string | null;
  image_url: string;
  image_alt: string;
};

export type ServiceOfferingRow = {
  id: string;
  kind: "utama" | "tambahan" | "detail";
  slug: string;
  title: string;
  description: string | null;
  href: string | null;
  image_url: string | null;
  image_alt: string | null;
  sort_order: number | null;
  is_active: boolean;
};

export type GalleryItemRow = {
  id: string;
  device: DeviceSpecific;
  device_model: string;
  title: string;
  complaint: string;
  solution: string;
  duration: string;
  before_url: string;
  before_alt: string;
  after_url: string;
  after_alt: string;
  sort_order: number | null;
  is_active: boolean;
};

export type SiteContent = {
  hero: SiteHero;
  services: ServiceOffering[];
  gallery: BeforeAfterItem[];
};

export const staticHero: SiteHero = {
  eyebrow: "Servis perangkat · Pulo Gebang, Jakarta Timur",
  title: "Servis HP, Laptop, PC & Printer",
  subtitle:
    "Perbaikan, perawatan, dan pemulihan data dengan teknisi berpengalaman. Perangkat diperiksa dulu, biaya disepakati, baru dikerjakan.",
  badges: ["Diagnosa gratis", "Harga disepakati dulu", `Garansi ${site.guarantee}`],
  imageUrl: "/images/hero-devices.jpg",
  imageAlt: "Laptop, handphone, PC, dan printer yang kami servis",
};

const mainServices: Record<
  DeviceKey,
  Pick<ServiceOffering, "title" | "description" | "href">
> = {
  hp: {
    title: "Servis HP",
    description: "Layar, baterai, konektor, sampai perbaikan board.",
    href: "/layanan#hp",
  },
  laptop: {
    title: "Servis Laptop",
    description: "Layar, keyboard, engsel, upgrade RAM dan SSD.",
    href: "/layanan#laptop",
  },
  pc: {
    title: "Servis PC",
    description: "Tidak menyala, panas berlebih, rakit, dan upgrade.",
    href: "/layanan#pc",
  },
  printer: {
    title: "Servis Printer",
    description: "Head bergaris, kertas macet, tinta, dan board.",
    href: "/layanan#printer",
  },
};

const extraServices: Array<Pick<ServiceOffering, "slug" | "title" | "href">> = [
  { slug: "pemulihan-data", title: "Pemulihan data", href: "/layanan" },
  { slug: "jaringan", title: "Jaringan & network", href: "/kontak" },
  { slug: "maintenance", title: "Maintenance & upgrade", href: "/layanan" },
  { slug: "it-support", title: "IT support kantor", href: "/kontak" },
];

const detailServices: Record<
  DeviceKey,
  Pick<ServiceOffering, "title" | "description" | "imageUrl" | "imageAlt">
> = {
  hp: {
    title: "Servis HP",
    description:
      "Dari layar pecah sampai ponsel yang tidak mau menyala setelah kena air. Pengerjaan board dikerjakan di tempat, bukan dikirim ke pihak ketiga.",
    imageUrl: "/images/repair-lab.webp",
    imageAlt:
      "Teknisi membuka cangkang ponsel dengan alat presisi di meja kerja",
  },
  laptop: {
    title: "Servis Laptop",
    description:
      "Laptop lambat, layar bergaris, engsel patah, atau mati total. Kami cek dulu apakah perbaikannya masih sepadan dengan harga perangkat.",
    imageUrl: "/images/laptop-repair-tall.webp",
    imageAlt:
      "Bagian dalam laptop terbuka memperlihatkan baterai, kipas, dan slot memori",
  },
  pc: {
    title: "Servis PC",
    description:
      "PC rakitan yang tidak menyala, panas berlebih, atau butuh upgrade. Untuk rakit baru, kami bantu pilih part sesuai budget dan kebutuhan.",
    imageUrl: "/images/motherboard-6.webp",
    imageAlt:
      "Motherboard komputer dengan soket prosesor dan slot memori terlihat dari dekat",
  },
  printer: {
    title: "Servis Printer",
    description:
      "Cetakan bergaris, kertas macet, tinta tidak keluar, atau printer yang tidak terdeteksi. Kami tangani inkjet, laser, dan multifungsi.",
    imageUrl: "/images/printer-repair.webp",
    imageAlt: "Teknisi memeriksa bagian dalam printer yang sudah dibuka",
  },
};

export const staticOfferings: ServiceOffering[] = [
  ...deviceOrder.map((device, index) => ({
    id: device,
    kind: "utama" as const,
    slug: device,
    ...mainServices[device],
    imageUrl: "",
    imageAlt: "",
    sort: (index + 1) * 10,
  })),
  ...extraServices.map((item, index) => ({
    id: item.slug,
    kind: "tambahan" as const,
    ...item,
    description: "",
    imageUrl: "",
    imageAlt: "",
    sort: (index + 1) * 10,
  })),
  ...deviceOrder.map((device, index) => ({
    id: device,
    kind: "detail" as const,
    slug: device,
    ...detailServices[device],
    href: "",
    sort: (index + 1) * 10,
  })),
];

export const staticGallery: BeforeAfterItem[] = [
  {
    id: "case-laptop-overheat",
    title: "Pembersihan Thermal Paste & Fan Macet",
    device: "laptop",
    deviceModel: "Asus ROG Strix G15",
    complaint:
      "Laptop mati mendadak saat rendering video, suhu CPU menembus 98°C dan kipas bising berderit.",
    solution:
      "Pembersihan kerak debu exhaust, penggantian pasta thermal grizzly, dan pelumasan bearing kipas pendingin.",
    duration: "2 jam",
    before: {
      src: "/images/laptop-repair-tall.webp",
      alt: "Kondisi exhaust dan pendingin laptop kotor tertutup kerak debu tebal",
    },
    after: {
      src: "/images/laptop-repair-wide.webp",
      alt: "Komponen pendingin laptop bersih setelah dibersihkan dan pasta thermal baru",
    },
  },
  {
    id: "case-hp-lcd",
    title: "Penggantian Layar & Touchscreen Retak",
    device: "hp",
    deviceModel: "Samsung Galaxy A54 5G",
    complaint:
      "Layar retak seribu akibat jatuh dari motor, sentuhan ghost touch dan garis hijau vertikal.",
    solution:
      "Pemasangan panel OLED original baru, kalibrasi sensor sentuh, dan pemasangan pelindung hydrogel presisi.",
    duration: "90 menit",
    before: {
      src: "/images/hero-devices.jpg",
      alt: "Layar smartphone retak parah dengan garis artefak sebelum diservis",
    },
    after: {
      src: "/images/repair-lab.webp",
      alt: "Layar smartphone kembali mulus dan menyala tajam setelah diganti panel baru",
    },
  },
  {
    id: "case-pc-motherboard",
    title: "Restorasi Motherboard Korosi Lembap",
    device: "pc",
    deviceModel: "Custom PC Ryzen 5 / B450M",
    complaint:
      "PC tidak menyala sama sekali (no power), lampu indikator mati setelah lama disimpan di ruangan lembap.",
    solution:
      "Pembersihan jalur korosi ultrasonic, penggantian kapasitor SMD bocor, dan pelapisan isolator protektif.",
    duration: "1 hari",
    before: {
      src: "/images/motherboard-6.webp",
      alt: "Jalur motherboard kotor oleh oksidasi dan jamur korosi",
    },
    after: {
      src: "/images/motherboard-11.webp",
      alt: "Jalur motherboard bersih mengilap setelah restorasi komponen",
    },
  },
  {
    id: "case-printer-roller",
    title: "Perbaikan Paper Jam & Roller Haus",
    device: "printer",
    deviceModel: "Epson EcoTank L3210",
    complaint:
      "Kertas selalu tersangkut (paper jam) saat menarik kertas kedua, lampu indikator merah berkedip.",
    solution:
      "Penggantian pickup roller karet aus, pembersihan sensor kertas optik, dan realignment tray penarik.",
    duration: "1 jam",
    before: {
      src: "/images/printer-repair.webp",
      alt: "Mekanisme penarik kertas printer macet berdebu tinta kering",
    },
    after: {
      src: "/images/repair-lab.webp",
      alt: "Mekanisme printer berfungsi lancar menarik kertas tanpa macet",
    },
  },
];

export function filterGalleryCases(
  items: BeforeAfterItem[],
  category: DeviceCategory,
): BeforeAfterItem[] {
  if (category === "all") return items;
  return items.filter((item) => item.device === category);
}

const SERVICE_ICONS: Record<string, LucideIcon> = {
  hp: Smartphone,
  laptop: Laptop,
  pc: Monitor,
  printer: Printer,
};

export function serviceIcon(slug: string): LucideIcon {
  return SERVICE_ICONS[slug] ?? Wrench;
}

export const GALLERY_BUCKET = "gallery";

const GALLERY_URL_PREFIX = `/storage/v1/object/public/${GALLERY_BUCKET}/`;

/**
 * Path objek di bucket galeri milik env, atau null bila URL tidak sah. Env
 * dibaca per pemanggilan supaya tes bisa stub tanpa cache module.
 */
function galleryPath(url: string): string | null {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;

  let base: URL;
  let target: URL;
  try {
    base = new URL(baseUrl);
    target = new URL(url);
  } catch {
    return null;
  }

  // origin dibandingkan persis: host lain, atau http vs https, ditolak.
  if (target.origin !== base.origin) return null;
  if (!target.pathname.startsWith(GALLERY_URL_PREFIX)) return null;

  const path = target.pathname.slice(GALLERY_URL_PREFIX.length);
  // new URL sudah merapikan ".." literal; %2e%2e hanya terlihat setelah decode.
  let decoded: string;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    return null;
  }
  if (!decoded || decoded.split("/").includes("..")) return null;
  return path;
}

export function validateImageUrl(url: string): boolean {
  // Tolak URL protocol-relative ("//host/...") yang bukan path lokal.
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  return galleryPath(url) !== null;
}

export function galleryObjectPath(url: string): string | null {
  return galleryPath(url);
}

function compareBySort(
  a: { sort_order: number | null; title: string },
  b: { sort_order: number | null; title: string },
): number {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.title.localeCompare(b.title, "id");
}

function composeHero(row: SiteHeroRow): SiteHero {
  return {
    eyebrow: row.eyebrow,
    title: row.title,
    subtitle: row.subtitle,
    badges: [row.badge_1, row.badge_2, row.badge_3].filter(
      (badge): badge is string => badge !== null,
    ),
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
  };
}

function composeOffering(row: ServiceOfferingRow): ServiceOffering {
  return {
    id: row.id,
    kind: row.kind,
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    href: row.href ?? "",
    imageUrl: row.image_url ?? "",
    imageAlt: row.image_alt ?? "",
    sort: row.sort_order ?? 0,
  };
}

function composeGalleryItem(row: GalleryItemRow): BeforeAfterItem {
  return {
    id: row.id,
    title: row.title,
    device: row.device,
    deviceModel: row.device_model,
    complaint: row.complaint,
    solution: row.solution,
    duration: row.duration,
    before: { src: row.before_url, alt: row.before_alt },
    after: { src: row.after_url, alt: row.after_alt },
  };
}

/**
 * Fallback hanya bila sebuah bagian benar-benar tidak punya baris. Baris yang
 * dinonaktifkan owner tidak memunculkan contoh statis lagi — galeri yang
 * disembunyikan semua tampil kosong, sesuai tombol "sembunyikan".
 */
export function composeSiteContent(
  hero: SiteHeroRow | null,
  offerings: ServiceOfferingRow[],
  gallery: GalleryItemRow[],
): SiteContent {
  return {
    hero: hero ? composeHero(hero) : staticHero,
    services:
      offerings.length === 0
        ? staticOfferings
        : offerings
            .filter((row) => row.is_active !== false)
            .sort(compareBySort)
            .map(composeOffering),
    gallery:
      gallery.length === 0
        ? staticGallery
        : gallery
            .filter((row) => row.is_active !== false)
            .sort(compareBySort)
            .map(composeGalleryItem),
  };
}
