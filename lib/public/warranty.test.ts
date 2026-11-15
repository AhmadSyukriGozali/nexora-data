import { describe, expect, it } from "vitest";

import { toPublicWarranty } from "./warranty";

const base = {
  ticket_number: "NXD-2611-001-K9M4",
  device_type: "laptop",
  duration_days: 30,
  starts_at: "2026-11-01T03:00:00.000Z",
  expires_at: "2026-12-01T03:00:00.000Z",
  terms: "Kerusakan yang sama.",
  customer_name: "Budi Santoso",
  phone: "081234567890",
};

describe("toPublicWarranty", () => {
  it("menandai garansi aktif sebelum tanggal berakhir", () => {
    const result = toPublicWarranty(base, new Date("2026-11-20T00:00:00.000Z"));
    expect(result.active).toBe(true);
  });

  it("menandai kedaluwarsa setelah tanggal berakhir", () => {
    const result = toPublicWarranty(base, new Date("2026-12-02T00:00:00.000Z"));
    expect(result.active).toBe(false);
  });

  it("tidak membocorkan data pelanggan", () => {
    const result = toPublicWarranty(base, new Date("2026-11-20T00:00:00.000Z"));
    expect(result).not.toHaveProperty("customer_name");
    expect(result).not.toHaveProperty("phone");
  });
});
