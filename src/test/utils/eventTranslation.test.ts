import { describe, expect, it } from "vitest";

import type { ApiEvent } from "@/types/event";
import { mapApiEvent } from "@/utils/vibe";

const event: ApiEvent = {
  id: "event-1",
  title: "Beach Party",
  description: "Music by the sea",
  translations: { pt: { title: "Festa na Praia" } },
  location: "Mindelo",
  eventDate: "2026-12-30",
  endDate: null,
  startTime: "20:00",
  endTime: null,
  image: null,
  category: "EVENTS",
  city: "mindelo",
  venueName: null,
  venueAddress: null,
  venueMapUrl: null,
  bookingWhatsapp: null,
  tickets: [],
  highlights: [],
  policy: [],
  status: "PUBLISHED",
};

describe("mapApiEvent translations", () => {
  it("uses the translation and falls back per field", () => {
    expect(mapApiEvent(event, "pt")).toMatchObject({
      title: "Festa na Praia",
      description: "Music by the sea",
    });
  });

  it("keeps the original text without a translation", () => {
    expect(mapApiEvent(event, "fr").title).toBe("Beach Party");
  });
});