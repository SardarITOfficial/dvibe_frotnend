import { describe, expect, it } from "vitest";

import { getTicketLabelKey } from "@/utils/vibe";

describe("getTicketLabelKey", () => {
  it("recognises standard labels in any case or accent", () => {
    expect(getTicketLabelKey(" Adult ")).toBe("adult");
    expect(getTicketLabelKey("Crianças")).toBe("child");
  });

  it("leaves custom ticket names untouched", () => {
    expect(getTicketLabelKey("VIP Entry")).toBeUndefined();
  });
});