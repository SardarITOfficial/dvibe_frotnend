import { describe, expect, it } from "vitest";

import type { PartnerMenuCategory } from "@/types";
import {
  buildCategoryPayload,
  buildItemPayload,
  isCategoryVisible,
  readTranslations,
} from "@/utils/partnerMenu";

function formData(entries: Record<string, string>) {
  const data = new FormData();
  Object.entries(entries).forEach(([key, value]) => data.append(key, value));
  return data;
}

describe("readTranslations", () => {
  it("keeps only filled locales and trims values", () => {
    const result = readTranslations(
      formData({ "name-pt": " Sopa ", "description-pt": "", "name-fr": "" }),
    );

    expect(result).toEqual({ pt: { name: "Sopa" } });
  });

  it("returns null when nothing is filled", () => {
    expect(readTranslations(formData({ "name-pt": "  " }))).toBeNull();
  });
});

describe("buildCategoryPayload", () => {
  it("maps the form to a payload", () => {
    const payload = buildCategoryPayload(
      formData({ name: " Starters ", description: "", sortOrder: "2", isActive: "on" }),
    );

    expect(payload).toMatchObject({
      name: "Starters",
      description: null,
      sortOrder: 2,
      isActive: true,
      translations: null,
    });
  });

  it("treats an unchecked box as inactive and an empty sort order as unset", () => {
    const payload = buildCategoryPayload(formData({ name: "Mains", sortOrder: "" }));

    expect(payload.isActive).toBe(false);
    expect(payload.sortOrder).toBeUndefined();
  });
});

describe("buildItemPayload", () => {
  it("converts the price to a number and nulls an empty description", () => {
    const payload = buildItemPayload(
      formData({ categoryId: "c1", name: " Soup ", description: "", price: "5.50" }),
    );

    expect(payload).toMatchObject({
      categoryId: "c1",
      name: "Soup",
      description: null,
      price: 5.5,
    });
  });
});

describe("isCategoryVisible", () => {
  const base: PartnerMenuCategory = {
    id: "c1",
    name: "Mains",
    description: null,
    translations: null,
    sortOrder: 0,
    isActive: true,
    items: [],
  };
  const item = {
    id: "i1",
    categoryId: "c1",
    name: "Soup",
    description: null,
    translations: null,
    price: "5.00",
    image: null,
    isAvailable: true,
  };

  it("hides empty categories", () => {
    expect(isCategoryVisible(base)).toBe(false);
  });

  it("hides categories whose items are all unavailable", () => {
    expect(isCategoryVisible({ ...base, items: [{ ...item, isAvailable: false }] })).toBe(false);
  });

  it("hides inactive categories", () => {
    expect(isCategoryVisible({ ...base, isActive: false, items: [item] })).toBe(false);
  });

  it("shows active categories with an available item", () => {
    expect(isCategoryVisible({ ...base, items: [item] })).toBe(true);
  });
});