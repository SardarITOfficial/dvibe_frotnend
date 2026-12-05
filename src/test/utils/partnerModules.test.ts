import { describe, expect, it } from "vitest";

import { PARTNER_MODULES } from "@/constants/partnerModules";

describe("PARTNER_MODULES", () => {
  it("has unique module ids", () => {
    const ids = PARTNER_MODULES.map((module) => module.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps every nav href inside its module path", () => {
    for (const module of PARTNER_MODULES) {
      for (const item of module.navItems) {
        expect(item.href.startsWith(`/partner/${module.id}/`)).toBe(true);
      }
    }
  });
});