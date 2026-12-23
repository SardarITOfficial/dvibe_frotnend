import { describe, expect, it } from "vitest";

import { convertCveToEur , parseCvePrice } from "@/utils/currency";

describe("convertCveToEur", () => {
  it("uses the fixed CVE rate", () => {
    expect(convertCveToEur(1000)).toBe(9.07);
    expect(convertCveToEur(0)).toBe(0);
  });
});

describe("parseCvePrice", () => {
  it("reads CVE prices only", () => {
    expect(parseCvePrice("3,000 CVE")).toBe(3000);
    expect(parseCvePrice("500 CVE")).toBe(500);
    expect(parseCvePrice("Free")).toBeNull();
  });
});