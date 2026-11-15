import { describe, expect, it } from "vitest";

import { estimates as staticEstimates } from "@/lib/content";

import { composePublicRates, type RateRow } from "./rates";

describe("composePublicRates", () => {
  it("mengganti keluhan perangkat yang punya baris dan mempertahankan sisanya", () => {
    const rows: RateRow[] = [
      {
        kind: "keluhan",
        device_type: "hp",
        label: "Layar pecah",
        price_label: "Rp200 rb – Rp1,2 jt",
        detail: null,
        sort_order: 10,
      },
    ];

    const { estimates } = composePublicRates(rows);

    expect(estimates.hp.items).toEqual([
      { issue: "Layar pecah", price: "Rp200 rb – Rp1,2 jt", detail: "" },
    ]);
    expect(estimates.laptop).toEqual(staticEstimates.laptop);
  });

  it("mengurutkan baris keluhan sesuai sort_order", () => {
    const rows: RateRow[] = [
      { kind: "keluhan", device_type: "pc", label: "Kedua", price_label: "Rp2", sort_order: 20 },
      { kind: "keluhan", device_type: "pc", label: "Pertama", price_label: "Rp1", sort_order: 10 },
    ];

    const { estimates } = composePublicRates(rows);

    expect(estimates.pc.items.map((item) => item.issue)).toEqual([
      "Pertama",
      "Kedua",
    ]);
  });

  it("menyusun tabel perangkat dan mengisi sel kosong dengan tanda pisah", () => {
    const rows: RateRow[] = [
      { kind: "tabel", device_type: "hp", label: "Ganti layar", price_label: "350 rb", sort_order: 20 },
      { kind: "tabel", device_type: "laptop", label: "Ganti layar", price_label: "700 rb", sort_order: 20 },
      { kind: "tabel", device_type: "printer", label: "Servis head", price_label: "75 rb", sort_order: 10 },
    ];

    const { priceRows } = composePublicRates(rows);

    expect(priceRows.map((row) => row.action)).toEqual([
      "Servis head",
      "Ganti layar",
    ]);
    expect(priceRows[1]).toEqual({
      action: "Ganti layar",
      hp: "350 rb",
      laptop: "700 rb",
      pc: "—",
      printer: "—",
    });
  });

  it("memakai konten statis bila semua baris nonaktif", () => {
    const rows: RateRow[] = [
      {
        kind: "keluhan",
        device_type: "hp",
        label: "Layar pecah",
        price_label: "Rp1",
        is_active: false,
      },
    ];

    const { estimates, priceRows } = composePublicRates(rows);

    expect(estimates).toEqual(staticEstimates);
    expect(priceRows).toHaveLength(10);
  });
});
