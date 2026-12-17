import { describe, expect, it } from "vitest";

import {
  PARTNER_MODULES,
  PARTNER_SIDEBAR_ITEMS,
} from "@/constants/partnerModules";
import type { PartnerSidebarItem } from "@/types";

const allItems: PartnerSidebarItem[] = PARTNER_SIDEBAR_ITEMS.flatMap((item) => [
  item,
  ...(item.children ?? []),
]);

describe("PARTNER_SIDEBAR_ITEMS", () => {
  it("lists the 13 partner sections in the staging order", () => {
    expect(PARTNER_SIDEBAR_ITEMS.map((item) => item.key)).toEqual([
      "dashboard",
      "restaurant",
      "menuSection",
      "modifiers",
      "moments",
      "orders",
      "invoicing",
      "tables",
      "reservations",
      "notes",
      "events",
      "promotions",
      "settings",
    ]);
  });

  it("keeps every existing module page reachable from the sidebar", () => {
    const linkedHrefs = allItems
      .filter((item) => !item.isComingSoon)
      .map((item) => item.href);

    for (const { href } of PARTNER_MODULES.flatMap(
      (partnerModule) => partnerModule.navItems,
    )) {
      expect(linkedHrefs).toContain(href);
    }
  });

  it("uses unique keys across the whole sidebar", () => {
    const keys = allItems.map((item) => item.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("does not nest coming-soon items", () => {
    for (const item of PARTNER_SIDEBAR_ITEMS) {
      if (item.isComingSoon) expect(item.children).toBeUndefined();
    }
  });
});