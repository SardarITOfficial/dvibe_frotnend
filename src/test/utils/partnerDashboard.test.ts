import { describe, expect, it } from "vitest";

import type { PartnerMenuCategory } from "@/types";
import { getPartnerMenuStats } from "@/utils/partnerDashboard";

function buildCategory(id: string, availability: boolean[]) {
  return {
    id,
    name: `Category ${id}`,
    isActive: true,
    items: availability.map((isAvailable, index) => ({
      id: `${id}-${index}`,
      name: `Item ${index}`,
      isAvailable,
    })),
  } as unknown as PartnerMenuCategory;
}

describe("getPartnerMenuStats", () => {
  it("counts items, availability and categories", () => {
    const stats = getPartnerMenuStats([
      buildCategory("a", [true, false, true]),
      buildCategory("b", [false]),
    ]);

    expect(stats.totalItems).toBe(4);
    expect(stats.availableItems).toBe(2);
    expect(stats.unavailableItems).toBe(2);
    expect(stats.totalCategories).toBe(2);
    expect(stats.itemsPerCategory).toEqual([
      { id: "a", name: "Category a", count: 3 },
      { id: "b", name: "Category b", count: 1 },
    ]);
  });

  it("returns zeros for an empty menu", () => {
    const stats = getPartnerMenuStats([]);

    expect(stats.totalItems).toBe(0);
    expect(stats.itemsPerCategory).toEqual([]);
  });
});