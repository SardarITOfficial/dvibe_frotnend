import { beforeEach, describe, it, expect, vi } from "vitest";

import {
  getConfirmedEvents,
  getVibeEvent,
  getVibeEvents,
} from "@/lib/api/events";
import { ApiError } from "@/lib/api/partnerClient";
import { fetchApi } from "@/lib/api/publicClient";
import { makeApiEvent } from "@/test/utils/apiEvents";

vi.mock("@/lib/api/publicClient", () => ({ fetchApi: vi.fn() }));

const fetchApiMock = vi.mocked(fetchApi);

const EVENTS = [
  makeApiEvent({ id: "street-market", eventDate: "2026-12-06", startTime: "10:00" }),
  makeApiEvent({ id: "acoustic-sessions", eventDate: "2026-12-05", startTime: "20:00" }),
  makeApiEvent({ id: "morna-night", eventDate: "2026-12-04", startTime: "21:00" }),
  makeApiEvent({ id: "dj-night", eventDate: "2026-12-05", startTime: "00:00" }),
];

describe("getVibeEvents", () => {
  beforeEach(() => {
    fetchApiMock.mockReset();
  });

  it("should request upcoming events and map them", async () => {
    fetchApiMock.mockResolvedValue([EVENTS[0]]);

    const events = await getVibeEvents();

    expect(fetchApiMock).toHaveBeenCalledWith("/events?upcoming=true&limit=100");
    expect(events.map((event) => event.id)).toEqual(["street-market"]);
    expect(events[0].date).toBe("2026-12-06");
  });

  it("should leave out cancelled events", async () => {
    fetchApiMock.mockResolvedValue([
      makeApiEvent({ id: "cancelled", status: "CANCELLED" }),
      makeApiEvent({ id: "active" }),
    ]);

    const events = await getVibeEvents();

    expect(events.map((event) => event.id)).toEqual(["active"]);
  });
});

describe("getVibeEvent", () => {
  beforeEach(() => {
    fetchApiMock.mockReset();
  });

  it("should return the mapped event", async () => {
    fetchApiMock.mockResolvedValue(makeApiEvent({ id: "morna-night" }));

    const event = await getVibeEvent("morna-night");

    expect(fetchApiMock).toHaveBeenCalledWith("/events/morna-night");
    expect(event?.id).toBe("morna-night");
  });

  it("should return undefined for a cancelled event", async () => {
    fetchApiMock.mockResolvedValue(makeApiEvent({ status: "CANCELLED" }));

    expect(await getVibeEvent("event-1")).toBeUndefined();
  });

  it("should return undefined when the API answers 404", async () => {
    fetchApiMock.mockRejectedValue(new ApiError(404, "Event not found"));

    expect(await getVibeEvent("missing")).toBeUndefined();
  });

  it("should rethrow other errors", async () => {
    fetchApiMock.mockRejectedValue(new ApiError(500, "Server error"));

    await expect(getVibeEvent("event-1")).rejects.toMatchObject({
      status: 500,
    });
  });
});

describe("getConfirmedEvents", () => {
  beforeEach(() => {
    fetchApiMock.mockReset();
    fetchApiMock.mockResolvedValue(EVENTS);
  });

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