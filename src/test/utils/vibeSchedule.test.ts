import { describe, expect, it } from "vitest";

import { getVibeDateRange } from "@/utils/vibe";

describe("this week range", () => {
  it.each([
    ["2026-09-30", "2026-09-28", "2026-10-04"],
    ["2026-12-31", "2026-12-28", "2027-01-03"],
    ["2027-01-03", "2026-12-28", "2027-01-03"],
  ])("returns Monday to Sunday for %s", (today, from, to) => {
    expect(getVibeDateRange("week", today)).toEqual({ from, to });
  });
});