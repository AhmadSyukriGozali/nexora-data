import { describe, expect, it } from "vitest";

import { buildBookingDays, jakartaClock, toJakartaIso } from "./booking-slots";

describe("buildBookingDays", () => {
  // 28 Nov 2026 09.00 WIB (Sabtu).
  const now = new Date("2026-11-28T02:00:00Z");

  it("memakai jam Jakarta, bukan jam perangkat", () => {
    expect(jakartaClock(now)).toEqual({
      year: 2026,
      month: 11,
      day: 28,
      minutes: 9 * 60,
    });
  });

  it("mulai dari slot yang masih lewat 1 jam lead time", () => {
    const [today] = buildBookingDays(now);

    expect(today.date).toBe("2026-11-28");
    expect(today.slots[0]).toBe("10.00");
    expect(today.slots.at(-1)).toBe("21.00");
  });

  it("menghasilkan 7 hari berturut-turut", () => {
    const days = buildBookingDays(now);

    expect(days).toHaveLength(7);
    expect(days.at(-1)?.date).toBe("2026-12-04");
    expect(days.every((day) => day.slots.length > 0)).toBe(true);
  });
});

describe("toJakartaIso", () => {
  it("menggeser WIB ke UTC", () => {
    expect(toJakartaIso("2026-11-28", "10.00")).toBe(
      "2026-11-28T03:00:00.000Z",
    );
  });
});
