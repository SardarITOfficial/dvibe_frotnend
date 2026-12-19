import { beforeEach, describe, expect, it, vi } from "vitest";

import { getRestaurantEvents } from "@/lib/api/events";
import { fetchApi } from "@/lib/api/publicClient";
import type { ApiEvent } from "@/types/event";

vi.mock("@/lib/api/publicClient", () => ({ fetchApi: vi.fn() }));

const fetchApiMock = vi.mocked(fetchApi);

const baseEvent: ApiEvent = {
  id: "event-1",
  title: "Live Morna",
  description: null,
  location: "Mindelo",
  eventDate: "2026-12-24",
  endDate: null,
  startTime: "20:00",
  endTime: null,
  image: null,
  category: "LIVE_MUSIC",
  city: "mindelo",
  venueName: null,
  venueAddress: null,
  venueMapUrl: null,
  bookingWhatsapp: null,
  tickets: [],
  highlights: [],
  policy: [],
  status: "PUBLISHED",
  restaurantId: "restaurant-1",
};

describe("getRestaurantEvents", () => {
  beforeEach(() => {
    fetchApiMock.mockReset();
  });

  it("returns only published events that belong to the restaurant", async () => {
    fetchApiMock.mockResolvedValue([
      baseEvent,
      { ...baseEvent, id: "event-2", restaurantId: "restaurant-2" },
      { ...baseEvent, id: "event-3", status: "DRAFT" },
      { ...baseEvent, id: "event-4", restaurantId: null },
    ]);

    const events = await getRestaurantEvents("restaurant-1");

    expect(events.map(({ id }) => id)).toEqual(["event-1"]);
  });

  it("returns an empty list when the events request fails", async () => {
    fetchApiMock.mockRejectedValue(new Error("network"));

    expect(await getRestaurantEvents("restaurant-1")).toEqual([]);
  });
});