import { describe, it, expect } from "vitest";

import type { AdminEventInput, AdminSunsetSpotInput } from "@/types";
import {
  adminEventSchema,
  adminSunsetSpotSchema,
} from "@/validations/admin.schema";

const validEvent: AdminEventInput = {
  title: "Morna Night",
  description: null,
  location: "Mindelo",
  eventDate: "2026-12-04",
  endDate: null,
  startTime: "21:00",
  endTime: null,
  image: "/image/vibe/live-music.jpg",
  category: "LIVE_MUSIC",
  city: "mindelo",
  venueName: null,
  venueAddress: null,
  venueMapUrl: null,
  bookingWhatsapp: null,
  tickets: [{ name: "Standard", price: "500 CVE" }],
  highlights: [],
  policy: [],
  status: "PUBLISHED",
};

const validSpot: AdminSunsetSpotInput = {
  name: "Laginha Beach",
  description: null,
  location: "Laginha",
  bestTime: "18:15",
  image: "/image/sunset/laginha.avif",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Laginha",
  status: "PUBLISHED",
  sortOrder: 0,
};

const isEventValid = (overrides: Partial<AdminEventInput>) =>
  adminEventSchema.isValidSync({ ...validEvent, ...overrides });

const isSpotValid = (overrides: Partial<AdminSunsetSpotInput>) =>
  adminSunsetSpotSchema.isValidSync({ ...validSpot, ...overrides });

describe("adminEventSchema", () => {
  it("should accept a valid event", () => {
    expect(isEventValid({})).toBe(true);
  });

  it("should require title, location, date and start time", () => {
    expect(isEventValid({ title: "" })).toBe(false);
    expect(isEventValid({ location: "" })).toBe(false);
    expect(isEventValid({ eventDate: "" })).toBe(false);
    expect(isEventValid({ startTime: "" })).toBe(false);
  });

  it("should reject an end date before the start date", () => {
    expect(isEventValid({ endDate: "2026-12-03" })).toBe(false);
    expect(isEventValid({ endDate: "2026-12-05" })).toBe(true);
  });

  it("should reject invalid times", () => {
    expect(isEventValid({ startTime: "9pm" })).toBe(false);
    expect(isEventValid({ endTime: "25:00" })).toBe(false);
  });

  it("should accept an image path or link and reject other text", () => {
    expect(isEventValid({ image: "https://example.com/a.jpg" })).toBe(true);
    expect(isEventValid({ image: "abc" })).toBe(false);
  });

  it("should require the venue fields together", () => {
    expect(isEventValid({ venueName: "Bay Terrace" })).toBe(false);
    expect(
      isEventValid({
        venueName: "Bay Terrace",
        venueAddress: "Av. Marginal",
        venueMapUrl: "https://maps.example.com",
      }),
    ).toBe(true);
  });

  it("should reject an invalid WhatsApp number", () => {
    expect(isEventValid({ bookingWhatsapp: "call me" })).toBe(false);
    expect(isEventValid({ bookingWhatsapp: "+238 999 00 01" })).toBe(true);
  });

  it("should reject incomplete ticket rows", () => {
    expect(isEventValid({ tickets: [{ name: "Standard", price: "" }] })).toBe(
      false,
    );
  });
});

describe("adminSunsetSpotSchema", () => {
  it("should accept a valid sunset spot", () => {
    expect(isSpotValid({})).toBe(true);
  });

  it("should require name, location, time, image and map link", () => {
    expect(isSpotValid({ name: "" })).toBe(false);
    expect(isSpotValid({ location: "" })).toBe(false);
    expect(isSpotValid({ bestTime: "" })).toBe(false);
    expect(isSpotValid({ image: "" })).toBe(false);
    expect(isSpotValid({ mapUrl: "" })).toBe(false);
  });

  it("should reject an invalid map link and sort order", () => {
    expect(isSpotValid({ mapUrl: "not a link" })).toBe(false);
    expect(isSpotValid({ sortOrder: -1 })).toBe(false);
    expect(isSpotValid({ sortOrder: Number.NaN })).toBe(false);
  });
});