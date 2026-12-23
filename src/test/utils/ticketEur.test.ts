import { describe, expect, it } from "vitest";

import { EMPTY_TICKET, buildEventPayload } from "@/utils/admin";

const buildTicket = (priceEur: string) =>
  buildEventPayload(new FormData(), {
    tickets: [
      { ...EMPTY_TICKET, name: "Adult", price: "1,000 CVE", priceEur },
    ],
    highlights: [],
    policy: [],
  }).tickets[0];

describe("ticket EUR price", () => {
  it("accepts a comma or dot decimal", () => {
    expect(buildTicket("9,50")?.priceEur).toBe(9.5);
    expect(buildTicket("9.07")?.priceEur).toBe(9.07);
  });

  it("omits an empty value", () => {
    expect(buildTicket("")).not.toHaveProperty("priceEur");
  });

  it("marks an ambiguous value as invalid", () => {
    expect(buildTicket("1,000")?.priceEur).toBeNaN();
  });
});