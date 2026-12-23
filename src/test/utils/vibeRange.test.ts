import { describe, expect, it } from "vitest";

import type { ApiEvent } from "@/types/event";
import {
  filterVibeEvents,
  getVibeDateRange,
  getVibeLocation,
  getVibeToday,
  mapApiEvent,
} from "@/utils/vibe";

const apiEvent: ApiEvent = {
  id: "1",
  title: "Night Party",
  description: null,
  location: "Dona, Laginha",
  eventDate: "2026-12-23",
  endDate: null,
  startTime: "22:00",
  endTime: "02:00",
  image: null,
  category: "NIGHTLIFE",
  city: "mindelo",
  venueName: "Dona",
  venueAddress: null,
  venueMapUrl: null,
  bookingWhatsapp: null,
  tickets: [],
  highlights: [],
  policy: [],
  status: "PUBLISHED",
};

describe("vibe date range", () => {
  it("covers Monday to Sunday across a month boundary", () => {
    expect(getVibeDateRange("week", "2026-12-01")).toEqual({
      from: "2026-11-30",
      to: "2026-12-06",
    });
  });

  it("covers Monday to Sunday across a year boundary", () => {
    expect(getVibeDateRange("week", "2027-01-03")).toEqual({
      from: "2026-12-28",
      to: "2027-01-03",
    });
  });

  it("uses the Cape Verde date", () => {
    expect(getVibeToday(new Date("2027-01-01T00:30:00Z"))).toBe("2026-12-31");
  });

  it("keeps an overnight event on its end date", () => {
    const events = filterVibeEvents([mapApiEvent(apiEvent)], {
      category: "all",
      time: "today",
      today: "2026-12-24",
    });

    expect(events).toHaveLength(1);
  });

  it("does not repeat the venue name", () => {
    expect(getVibeLocation(mapApiEvent(apiEvent))).toBe("Dona, Laginha");
  });
});