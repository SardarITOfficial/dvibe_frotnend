import { describe, it, expect } from "vitest";

import { DEFAULT_CITY } from "@/constants/locations";
import { filterByCity, parseCity } from "@/utils/location";

describe("parseCity", () => {
  it("should return a supported city", () => {
    expect(parseCity("praia")).toBe("praia");
  });

  it("should use the first value of an array", () => {
    expect(parseCity(["praia", "mindelo"])).toBe("praia");
  });

  it("should fall back to the default city when missing or unsupported", () => {
    expect(parseCity(undefined)).toBe(DEFAULT_CITY);
    expect(parseCity("lisbon")).toBe(DEFAULT_CITY);
  });
});

describe("filterByCity", () => {
  const items = [
    { id: "a", city: "mindelo" as const },
    { id: "b", city: "praia" as const },
  ];

  it("should keep only the items of the given city", () => {
    expect(filterByCity(items, "praia")).toEqual([items[1]]);
  });
});