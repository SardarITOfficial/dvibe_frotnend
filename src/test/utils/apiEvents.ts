import type { ApiEvent } from "@/types/event";

export const makeApiEvent = (overrides: Partial<ApiEvent> = {}): ApiEvent => ({
  id: "event-1",
  title: "Event",
  description: "About the event",
  location: "Mindelo",
  eventDate: "2026-12-04",
  endDate: null,
  startTime: "21:00",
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
  ...overrides,
});