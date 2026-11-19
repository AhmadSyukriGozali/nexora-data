import { describe, expect, it } from "vitest";
import {
  MANUAL_INVOICE_FLOW,
  ORDER_SEQUENCE,
  canTransitionBooking,
  canTransitionOrder,
} from "./status-flow";

describe("alur status order", () => {
  it("mengizinkan transisi yang ada di alur", () => {
    expect(canTransitionOrder("masuk", "diagnosa")).toBe(true);
  });

  it("menolak transisi mundur", () => {
    expect(canTransitionOrder("selesai", "dikerjakan")).toBe(false);
  });

  it("menjaga urutan jalur utama", () => {
    expect(ORDER_SEQUENCE).toEqual([
      "masuk",
      "diagnosa",
      "menunggu_persetujuan",
      "dikerjakan",
      "selesai",
      "diambil",
    ]);
  });

  it("tidak membiarkan staf memilih lunas", () => {
    expect(MANUAL_INVOICE_FLOW.draft).not.toContain("lunas");
  });
});

describe("alur status booking", () => {
  it("hanya boleh maju satu langkah", () => {
    expect(canTransitionBooking("baru", "dikonfirmasi")).toBe(true);
    expect(canTransitionBooking("baru", "dijadwalkan")).toBe(false);
  });

  it("menolak transisi mundur dan status final", () => {
    expect(canTransitionBooking("dijadwalkan", "dikonfirmasi")).toBe(false);
    expect(canTransitionBooking("dibatalkan", "baru")).toBe(false);
  });

  it("mengizinkan pembatalan sebelum status final", () => {
    expect(canTransitionBooking("baru", "dibatalkan")).toBe(true);
    expect(canTransitionBooking("dikonfirmasi", "dibatalkan")).toBe(true);
    expect(canTransitionBooking("dijadwalkan", "dibatalkan")).toBe(true);
  });
});
