import { describe, it, expect } from "vitest";

import { getConfirmedEvents } from "@/lib/api/events";

describe("getConfirmedEvents", () => {
  it("should return the events of the given city for today", async () => {
    const events = await getConfirmedEvents("mindelo", "today", "2026-12-04");

    expect(events.map((event) => event.id)).toEqual(["morna-night"]);
  });

  it("should return the weekend events sorted by date and time", async () => {
    const events = await getConfirmedEvents("mindelo", "weekend", "2026-12-04");

    expect(events.map((event) => event.id)).toEqual([
      "dj-night",
      "acoustic-sessions",
      "street-market",
    ]);
  });

  it("should return nothing for a city without events", async () => {
    expect(await getConfirmedEvents("praia", "upcoming", "2026-12-04")).toEqual(
      [],
    );
  });
});