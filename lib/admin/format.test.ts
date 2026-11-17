import { describe, expect, it } from "vitest";

import { formatRibuan, parseRibuan } from "./format";

describe("formatRibuan", () => {
  it("menyisipkan pemisah ribuan dan membuang non-digit", () => {
    expect(formatRibuan("200000")).toBe("200.000");
    expect(formatRibuan("2000001")).toBe("2.000.001");
    expect(formatRibuan("200.000")).toBe("200.000");
    expect(formatRibuan("")).toBe("");
  });
});

describe("parseRibuan", () => {
  it("mengembalikan angka murni dari input berformat", () => {
    expect(parseRibuan("200.000")).toBe(200000);
    expect(parseRibuan("")).toBe(0);
  });
});
