import { describe, it, expect } from "vitest";
import { makeApiEvent } from "@/test/utils/apiEvents";
import { VIBE_EVENTS, type VibeEvent } from "@/mocks/vibeEvents";
import {
  buildVibeHref,
  filterVibeEvents,
  getVibeCountdown,
  getVibeDateRange,
  getVibeEventById,
  getVibeEventStart,
  getVibeToday,
  parseVibeFilter,
  parseVibeTimeFilter,
  mapApiEvent,
  isPastVibeDate,
} from "@/utils/vibe";

const SATURDAY = "2026-11-21";

const getIds = (events: typeof VIBE_EVENTS) => events.map(({ id }) => id);
const base = VIBE_EVENTS[0];

const makeEvent = (
  overrides: Pick<VibeEvent, "id" | "category" | "date" | "time"> &
    Partial<Pick<VibeEvent, "endDate">>,
): VibeEvent => ({ ...base, ...overrides });

const EVENTS: VibeEvent[] = [
  makeEvent({
    id: "dj-night",
    category: "nightlife",
    date: "2026-12-05",
    time: "00:00",
  }),
  makeEvent({
    id: "beach-festival",
    category: "events",
    date: "2026-11-28",
    endDate: "2026-11-29",
    time: "16:00",
  }),
  makeEvent({
    id: "rooftop-party",
    category: "nightlife",
    date: "2026-11-27",
    time: "23:00",
  }),
  makeEvent({
    id: "street-market",
    category: "events",
    date: "2026-11-25",
    time: "10:00",
  }),
  makeEvent({
    id: "acoustic-sessions",
    category: "live-music",
    date: "2026-11-22",
    time: "20:00",
  }),
  makeEvent({
    id: "morna-night",
    category: "live-music",
    date: "2026-11-21",
    time: "21:00",
  }),
];
describe("parseVibeFilter", () => {
  it("should return a valid category", () => {
    expect(parseVibeFilter("events")).toBe("events");
  });

  it("should fall back to all for missing, unknown or repeated values", () => {
    expect(parseVibeFilter(undefined)).toBe("all");
    expect(parseVibeFilter("unknown")).toBe("all");
    expect(parseVibeFilter(["events", "nightlife"])).toBe("all");
  });
});

describe("parseVibeTimeFilter", () => {
  it("should return a valid time filter", () => {
    expect(parseVibeTimeFilter("weekend")).toBe("weekend");
  });

  it("should fall back to upcoming for missing or unknown values", () => {
    expect(parseVibeTimeFilter(undefined)).toBe("upcoming");
    expect(parseVibeTimeFilter("unknown")).toBe("upcoming");
  });
});

describe("getVibeToday", () => {
  it("should use the Cape Verde calendar day", () => {
    expect(getVibeToday(new Date("2026-11-22T00:30:00Z"))).toBe(SATURDAY);
  });
});

describe("getVibeDateRange", () => {
  it("should return today and tomorrow", () => {
    expect(getVibeDateRange("today", SATURDAY)).toEqual({
      from: "2026-11-21",
      to: "2026-11-21",
    });
    expect(getVibeDateRange("tomorrow", SATURDAY)).toEqual({
      from: "2026-11-22",
      to: "2026-11-22",
    });
  });

  it("should return the current weekend when today is Saturday", () => {
    expect(getVibeDateRange("weekend", SATURDAY)).toEqual({
      from: "2026-11-21",
      to: "2026-11-22",
    });
  });

  it("should return the next weekend on a weekday", () => {
    expect(getVibeDateRange("weekend", "2026-11-25")).toEqual({
      from: "2026-11-28",
      to: "2026-11-29",
    });
  });

  it("should return only today on Sunday", () => {
    expect(getVibeDateRange("weekend", "2026-11-22")).toEqual({
      from: "2026-11-22",
      to: "2026-11-22",
    });
  });

  it("should return seven days for this week and an open end for upcoming", () => {
    expect(getVibeDateRange("week", SATURDAY)).toEqual({
      from: "2026-11-21",
      to: "2026-11-27",
    });
    expect(getVibeDateRange("upcoming", SATURDAY)).toEqual({
      from: "2026-11-21",
      to: null,
    });
  });
});

describe("filterVibeEvents", () => {
  it("should return every upcoming event sorted by date", () => {
    const result = filterVibeEvents(EVENTS, {
      category: "all",
      time: "upcoming",
      today: SATURDAY,
    });

    expect(getIds(result)).toEqual([
      "morna-night",
      "acoustic-sessions",
      "street-market",
      "rooftop-party",
      "beach-festival",
      "dj-night",
    ]);
  });

  it("should sort events on the same day by start time", () => {
    const result = filterVibeEvents(
      [
        makeEvent({
          id: "late",
          category: "events",
          date: "2026-11-21",
          time: "23:00",
        }),
        makeEvent({
          id: "early",
          category: "events",
          date: "2026-11-21",
          time: "09:00",
        }),
      ],
      { category: "all", time: "today", today: SATURDAY },
    );

    expect(getIds(result)).toEqual(["early", "late"]);
  });

  it("should filter by day", () => {
    const result = filterVibeEvents(EVENTS, {
      category: "all",
      time: "today",
      today: SATURDAY,
    });

    expect(getIds(result)).toEqual(["morna-night"]);
  });

  it("should filter by weekend and week", () => {
    expect(
      getIds(
        filterVibeEvents(EVENTS, {
          category: "all",
          time: "weekend",
          today: SATURDAY,
        }),
      ),
    ).toEqual(["morna-night", "acoustic-sessions"]);

    expect(
      getIds(
        filterVibeEvents(EVENTS, {
          category: "all",
          time: "week",
          today: SATURDAY,
        }),
      ),
    ).toEqual([
      "morna-night",
      "acoustic-sessions",
      "street-market",
      "rooftop-party",
    ]);
  });

  it("should combine category and time", () => {
    const result = filterVibeEvents(EVENTS, {
      category: "nightlife",
      time: "week",
      today: SATURDAY,
    });

    expect(getIds(result)).toEqual(["rooftop-party"]);
  });

  it("should exclude events before today", () => {
    const result = filterVibeEvents(EVENTS, {
      category: "all",
      time: "upcoming",
      today: "2026-12-01",
    });

    expect(getIds(result)).toEqual(["dj-night"]);
  });

  it("should include multi-day events that are still running", () => {
    const festival = makeEvent({
      id: "festival",
      category: "events",
      date: "2026-11-19",
      endDate: "2026-11-23",
      time: "16:00",
    });

    const result = filterVibeEvents([festival], {
      category: "all",
      time: "today",
      today: SATURDAY,
    });

    expect(getIds(result)).toEqual(["festival"]);
  });
});

describe("buildVibeHref", () => {
  it("should omit default values", () => {
    expect(buildVibeHref({ category: "all", time: "upcoming" })).toBe("/vibe");
  });

  it("should include only non-default values", () => {
    expect(buildVibeHref({ category: "events", time: "upcoming" })).toBe(
      "/vibe?category=events",
    );
    expect(buildVibeHref({ category: "all", time: "weekend" })).toBe(
      "/vibe?when=weekend",
    );
    expect(buildVibeHref({ category: "events", time: "today" })).toBe(
      "/vibe?category=events&when=today",
    );
  });
});

describe("getVibeEventById", () => {
  it("should return the matching event", () => {
    expect(getVibeEventById(VIBE_EVENTS, "dj-night")?.id).toBe("dj-night");
  });

  it("should return undefined for an unknown id", () => {
    expect(getVibeEventById(VIBE_EVENTS, "missing")).toBeUndefined();
  });
});

describe("getVibeEventStart", () => {
  it("should convert the Cape Verde start time to a timestamp", () => {
    expect(getVibeEventStart("2026-11-21", "21:00")).toBe(
      Date.UTC(2026, 10, 21, 22, 0, 0),
    );
  });
});

describe("getVibeCountdown", () => {
  const start = getVibeEventStart("2026-11-21", "21:00");

  it("should split the remaining time into units", () => {
    const now = start - (86400 + 2 * 3600 + 3 * 60 + 4) * 1000;

    expect(getVibeCountdown(start, now)).toEqual({
      days: 1,
      hours: 2,
      minutes: 3,
      seconds: 4,
    });
  });

  it("should return null once the event has started", () => {
    expect(getVibeCountdown(start, start)).toBeNull();
    expect(getVibeCountdown(start, start + 1000)).toBeNull();
  });
});
describe("buildVibeHref with a city", () => {
  it("should leave the default city out of the URL", () => {
    expect(
      buildVibeHref({ category: "all", time: "upcoming", city: "mindelo" }),
    ).toBe("/vibe");
  });

  it("should add a non-default city and keep the other filters", () => {
    expect(
      buildVibeHref({ category: "nightlife", time: "weekend", city: "praia" }),
    ).toBe("/vibe?city=praia&category=nightlife&when=weekend");
  });
});

describe("mapApiEvent", () => {
  it("should map the API fields to the frontend event", () => {
    const result = mapApiEvent(
      makeApiEvent({
        id: "beach-festival",
        category: "LIVE_MUSIC",
        eventDate: "2026-12-12",
        endDate: "2026-12-13",
        startTime: "16:00",
        image: "/image/vibe/events.png",
        bookingWhatsapp: "+238 999 00 03",
        tickets: [{ name: "Day Pass", price: "300 CVE" }],
      }),
    );

    expect(result).toMatchObject({
      id: "beach-festival",
      category: "live-music",
      date: "2026-12-12",
      endDate: "2026-12-13",
      time: "16:00",
      image: "/image/vibe/events.png",
      booking: { whatsapp: "+238 999 00 03" },
      tickets: [{ name: "Day Pass", price: "300 CVE" }],
    });
  });

  it("should leave out endDate, venue and booking when they are missing", () => {
    const result = mapApiEvent(makeApiEvent());

    expect(result.endDate).toBeUndefined();
    expect(result.venue).toBeUndefined();
    expect(result.booking).toBeUndefined();
  });

  it("should build the venue only when name, address and map link are set", () => {
    const partial = mapApiEvent(makeApiEvent({ venueName: "Bay Terrace" }));
    const complete = mapApiEvent(
      makeApiEvent({
        venueName: "Bay Terrace",
        venueAddress: "Av. Marginal",
        venueMapUrl: "https://maps.example.com",
      }),
    );

    expect(partial.venue).toBeUndefined();
    expect(complete.venue).toEqual({
      name: "Bay Terrace",
      address: "Av. Marginal",
      mapUrl: "https://maps.example.com",
    });
  });

  it("should fall back to a category image and an empty description", () => {
    const result = mapApiEvent(
      makeApiEvent({ category: "NIGHTLIFE", image: null, description: null }),
    );

    expect(result.image).toBe("/image/vibe/nightlife.jpg");
    expect(result.description).toBe("");
  });

  it("should fall back to the default city for an unknown city", () => {
    expect(mapApiEvent(makeApiEvent({ city: "unknown" })).city).toBe("mindelo");
  });
});

describe("isPastVibeDate", () => {
  it("flags earlier dates only", () => {
    expect(isPastVibeDate("2026-12-18", "2026-12-19")).toBe(true);
    expect(isPastVibeDate("2026-12-19", "2026-12-19")).toBe(false);
    expect(isPastVibeDate("2026-12-20", "2026-12-19")).toBe(false);
  });
});
