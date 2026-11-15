import {
  deviceOrder,
  estimates as staticEstimates,
  priceRows as staticPriceRows,
  type DeviceEstimates,
  type DeviceKey,
} from "@/lib/content";

export type RateKind = "keluhan" | "tabel";

/**
 * Baris tarif dari database. Harga tetap berupa teks tampilan supaya salinan
 * yang sudah dipakai pelanggan tidak berubah saat pindah dari lib/content.ts.
 */
export type RateRow = {
  kind: RateKind;
  device_type: DeviceKey;
  label: string;
  price_label: string;
  detail?: string | null;
  sort_order?: number | null;
  is_active?: boolean;
};

export type PriceRow = {
  action: string;
  hp: string;
  laptop: string;
  pc: string;
  printer: string;
};

export type PublicRates = {
  estimates: Record<DeviceKey, DeviceEstimates>;
  priceRows: PriceRow[];
};

function compareRate(a: RateRow, b: RateRow): number {
  return (
    (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
    a.label.localeCompare(b.label, "id")
  );
}

/**
 * Susun data publik dari baris database. Bila sebuah bagian belum punya baris
 * aktif sama sekali, bagian itu memakai konten statis — situs tidak pernah
 * tampil kosong saat migrasi belum dijalankan atau owner menonaktifkan semua
 * baris tanpa sengaja.
 */
export function composePublicRates(rows: RateRow[]): PublicRates {
  const active = rows.filter((row) => row.is_active !== false);

  const estimates = { ...staticEstimates } as Record<DeviceKey, DeviceEstimates>;
  const complaintRows = active.filter((row) => row.kind === "keluhan");

  for (const device of deviceOrder) {
    const items = complaintRows
      .filter((row) => row.device_type === device)
      .sort(compareRate)
      .map((row) => ({
        issue: row.label,
        price: row.price_label,
        detail: row.detail?.trim() ?? "",
      }));

    if (items.length > 0) {
      estimates[device] = { ...staticEstimates[device], items };
    }
  }

  const tableRows = active.filter((row) => row.kind === "tabel");
  const orderByAction = new Map<string, number>();

  for (const row of tableRows) {
    const order = row.sort_order ?? 0;
    const current = orderByAction.get(row.label);
    if (current === undefined || order < current) {
      orderByAction.set(row.label, order);
    }
  }

  const priceRows: PriceRow[] =
    orderByAction.size === 0
      ? staticPriceRows.map((row) => ({ ...row }))
      : [...orderByAction.entries()]
          .sort(([aLabel, aOrder], [bLabel, bOrder]) =>
            aOrder - bOrder || aLabel.localeCompare(bLabel, "id"),
          )
          .map(([action]) => {
            const row: PriceRow = {
              action,
              hp: "—",
              laptop: "—",
              pc: "—",
              printer: "—",
            };

            for (const rate of tableRows) {
              if (rate.label === action) {
                row[rate.device_type] = rate.price_label;
              }
            }

            return row;
          });

  return { estimates, priceRows };
}
