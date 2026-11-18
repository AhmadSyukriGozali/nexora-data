import { reviewUrl, site, trackingUrl } from "@/lib/site";

import { serviceStatusLabels } from "./format";
import type { Order, ServiceStatus } from "./types";

/**
 * Nomor HP Indonesia → format wa.me tanpa tanda plus.
 * Menerima `0815…`, `+62 815…`, atau `815…`; null bila terlalu pendek.
 */
export function waNumber(phone: string | null | undefined): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

const STATUS_MESSAGES: Record<ServiceStatus, string> = {
  masuk: "Unit sudah kami terima dan menunggu pemeriksaan teknisi.",
  diagnosa: "Teknisi sedang memeriksa penyebab kerusakan.",
  menunggu_persetujuan:
    "Kami sudah punya estimasi biaya. Mohon konfirmasi agar pengerjaan bisa dimulai.",
  dikerjakan: "Perbaikan sedang dikerjakan.",
  menunggu_sparepart: "Pengerjaan tertunda karena menunggu sparepart.",
  selesai: "Unit sudah selesai dan siap diambil pada jam operasional.",
  diambil: "Unit sudah diserahkan kembali. Garansi mengikuti kesepakatan saat pengambilan.",
  batal: "Servis dibatalkan. Hubungi kami kalau ingin mengambil unit.",
};

export function orderStatusMessage(
  order: Order,
  status: ServiceStatus = order.status,
): string {
  const device = order.device
    ? `${order.device.brand} ${order.device.model}`.trim()
    : "perangkat Anda";
  const name = order.customer?.full_name ?? "Bapak/Ibu";

  return [
    `Halo ${name}, update servis ${device} Anda di ${site.name}.`,
    "",
    `Kode servis: ${order.ticket_number}`,
    `Status: ${serviceStatusLabels[status]}`,
    "",
    STATUS_MESSAGES[status],
    "",
    `Cek progres: ${trackingUrl(order.ticket_number)}`,
    "Balas pesan ini kalau ada pertanyaan.",
    // Ajakan ulasan hanya setelah unit diserahkan, bukan saat masih dikerjakan.
    ...(status === "diambil"
      ? [
          "",
          "Puas dengan hasil servisnya? Boleh minta 30 detik untuk menulis ulasan?",
          "Kritik juga kami baca dan pakai untuk perbaikan.",
          `Tulis ulasan: ${reviewUrl(order.ticket_number)}`,
        ]
      : []),
  ].join("\n");
}

/**
 * Tautan wa.me ke pelanggan; null bila nomor tidak bisa dipakai.
 * `status` dipakai untuk pesan setelah status berubah (data order di layar
 * masih memuat status lama sampai halaman dimuat ulang).
 */
export function waCustomerLink(
  order: Order,
  status: ServiceStatus = order.status,
): string | null {
  const number = waNumber(order.customer?.phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(
    orderStatusMessage(order, status),
  )}`;
}
