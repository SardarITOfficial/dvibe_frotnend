export type ApiEventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

export type ApiEventCategory = "LIVE_MUSIC" | "EVENTS" | "NIGHTLIFE";

export type ApiEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string;
  eventDate: string;
  endDate: string | null;
  startTime: string;
  endTime: string | null;
  image: string | null;
  category: ApiEventCategory;
  city: string;
  venueName: string | null;
  venueAddress: string | null;
  venueMapUrl: string | null;
  bookingWhatsapp: string | null;
  tickets: { name: string; price: string; description?: string }[];
  highlights: { title: string; description: string }[];
  policy: { title: string; text: string }[];
  status: ApiEventStatus;
  restaurantId?: string | null;
};