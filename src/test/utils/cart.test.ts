import { describe, expect, it } from "vitest";

import { buildOrderNotes } from "@/utils/cart";
import type { PricedCartLine } from "@/utils/cart";

const line = (name: string, note: string): PricedCartLine => ({
  menuItemId: name,
  quantity: 1,
  note,
  lineTotal: 100,
  item: { id: name, name, description: "", price: 100, isAvailable: true },
});

describe("buildOrderNotes", () => {
  it("merges the order note and item notes", () => {
    expect(
      buildOrderNotes(" No onions ", [line("Pizza", "well done"), line("Cola", "")]),
    ).toBe("No onions\nPizza: well done");
  });

  it("returns an empty string when there are no notes", () => {
    expect(buildOrderNotes("", [line("Pizza", " ")])).toBe("");
  });

  it("caps the notes at the backend limit", () => {
    expect(buildOrderNotes("a".repeat(600), [])).toHaveLength(500);
  });
});