import { describe, expect, it } from "vitest";

import { convertCveToEur } from "@/utils/currency";

describe("convertCveToEur", () => {
  it("uses the fixed CVE rate", () => {
    expect(convertCveToEur(1000)).toBe(9.07);
    expect(convertCveToEur(0)).toBe(0);
  });
});