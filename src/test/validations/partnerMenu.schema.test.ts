import { describe, expect, it } from "vitest";

import {
  partnerCategorySchema,
  partnerItemSchema,
} from "@/validations/partnerMenu.schema";

describe("partnerCategorySchema", () => {
  it("requires a name", () => {
    expect(partnerCategorySchema.isValidSync({ name: "", sortOrder: "" })).toBe(false);
  });

  it("accepts an empty sort order and rejects negatives or decimals", () => {
    expect(partnerCategorySchema.isValidSync({ name: "A", sortOrder: "" })).toBe(true);
    expect(partnerCategorySchema.isValidSync({ name: "A", sortOrder: "-1" })).toBe(false);
    expect(partnerCategorySchema.isValidSync({ name: "A", sortOrder: "1.5" })).toBe(false);
  });
});

describe("partnerItemSchema", () => {
  const valid = { categoryId: "c1", name: "Soup", price: "5.50" };

  it("accepts a valid item", () => {
    expect(partnerItemSchema.isValidSync(valid)).toBe(true);
  });

  it("rejects an empty, zero, negative or non-numeric price", () => {
    for (const price of ["", "0", "-2", "abc", "5,50"]) {
      expect(partnerItemSchema.isValidSync({ ...valid, price })).toBe(false);
    }
  });

  it("rejects more than 2 decimals", () => {
    expect(partnerItemSchema.isValidSync({ ...valid, price: "5.555" })).toBe(false);
  });

  it("requires a category and a name", () => {
    expect(partnerItemSchema.isValidSync({ ...valid, categoryId: "" })).toBe(false);
    expect(partnerItemSchema.isValidSync({ ...valid, name: "" })).toBe(false);
  });
});