import { describe, it, expect } from "vitest";

import {
  buildEventPayload,
  buildSunsetSpotPayload,
  isImageReference,
  toEventRows,
  type EventRows,
} from "@/utils/admin";

const makeFormData = (values: Record<string, string>) => {
  const data = new FormData();
  Object.entries(values).forEach(([key, value]) => data.set(key, value));
  return data;
};

const NO_ROWS: EventRows = { tickets: [], highlights: [], policy: [] };

describe("buildEventPayload", () => {
  it("should trim values and turn empty optional fields into null", () => {
    const payload = buildEventPayload(
      makeFormData({
        title: "  Morna Night ",
        description: "",
        location: "Mindelo",
        eventDate: "2026-12-04",
        endDate: "",
        startTime: "21:00",
        endTime: "",
        image: "",
        category: "LIVE_MUSIC",
        city: "mindelo",
        venueName: "",
        venueAddress: "",
        venueMapUrl: "",
        bookingWhatsapp: "",
        status: "DRAFT",
      }),
      NO_ROWS,
    );

    expect(payload).toMatchObject({
      title: "Morna Night",
      description: null,
      endDate: null,
      endTime: null,
      image: null,
      venueName: null,
      bookingWhatsapp: null,
      category: "LIVE_MUSIC",
      status: "DRAFT",
    });
  });

  it("should fall back to EVENTS and PUBLISHED for unknown values", () => {
    const payload = buildEventPayload(
      makeFormData({ category: "other", status: "other" }),
      NO_ROWS,
    );

    expect(payload.category).toBe("EVENTS");
    expect(payload.status).toBe("PUBLISHED");
  });

  it("should drop empty rows and omit empty ticket descriptions", () => {
    const payload = buildEventPayload(makeFormData({}), {
      tickets: [
        { name: " Standard ", price: "500 CVE", description: "" , priceEur: "",},
        { name: "Table", price: "3,000 CVE", description: "Bay view" , priceEur: "", },
        { name: "", price: "", description: "" , priceEur: "", },
      ],
      highlights: [{ title: "", description: "" }],
      policy: [{ title: "Entry", text: "Show your booking" }],
    });

    expect(payload.tickets).toEqual([
      { name: "Standard", price: "500 CVE" },
      { name: "Table", price: "3,000 CVE", description: "Bay view" },
    ]);
    expect(payload.highlights).toEqual([]);
    expect(payload.policy).toEqual([
      { title: "Entry", text: "Show your booking" },
    ]);
  });

  it("should keep half-filled rows so validation can reject them", () => {
    const payload = buildEventPayload(makeFormData({}), {
      ...NO_ROWS,
      tickets: [{ name: "Standard", price: "", description: "" , priceEur: "",}],
    });

    expect(payload.tickets).toEqual([{ name: "Standard", price: "" }]);
  });
});

describe("toEventRows", () => {
  it("should give tickets without a description an empty string", () => {
    const rows = toEventRows({
      tickets: [{ name: "Free", price: "0 CVE" }],
      highlights: [],
      policy: [],
    });

    expect(rows.tickets).toEqual([
      { name: "Free", price: "0 CVE", priceEur: "", description: "" },
    ]);
  });
});

describe("buildSunsetSpotPayload", () => {
  it("should default the sort order to 0 and the status to PUBLISHED", () => {
    const payload = buildSunsetSpotPayload(
      makeFormData({ name: "Laginha Beach", sortOrder: "", status: "x" }),
    );

    expect(payload.sortOrder).toBe(0);
    expect(payload.status).toBe("PUBLISHED");
    expect(payload.description).toBeNull();
  });

  it("should parse the sort order as a number", () => {
    expect(
      buildSunsetSpotPayload(makeFormData({ sortOrder: "3" })).sortOrder,
    ).toBe(3);
  });
});

describe("isImageReference", () => {
  it("should accept site paths and http(s) links only", () => {
    expect(isImageReference("/image/vibe/dj.avif")).toBe(true);
    expect(isImageReference("https://api.example.com/uploads/a.jpg")).toBe(true);
    expect(isImageReference("abc")).toBe(false);
    expect(isImageReference("")).toBe(false);
  });
});