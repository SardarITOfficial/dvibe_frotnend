import type { VibeCategoryId, VibeEvent } from "@/mocks/vibeEvents";
import { CITY_IDS, DEFAULT_CITY } from "@/constants/locations";
import type { ApiEvent, ApiEventCategory } from "@/types/event";
import type { CityId } from "@/types/location";
export type VibeFilter = VibeCategoryId | "all";
export type VibeTimeFilter =
  | "today"
  | "tomorrow"
  | "weekend"
  | "week"
  | "upcoming";

type VibeDateRange = { from: string; to: string | null };

type VibeQuery = {
  category: VibeFilter;
  time: VibeTimeFilter;
};

export const VIBE_CATEGORY_IDS: readonly VibeCategoryId[] = [
  "live-music",
  "events",
  "nightlife",
];

export const VIBE_TIME_FILTERS: readonly VibeTimeFilter[] = [
  "today",
  "tomorrow",
  "weekend",
  "week",
  "upcoming",
];

export const DEFAULT_VIBE_TIME_FILTER: VibeTimeFilter = "upcoming";

export const VIBE_DATE_FORMAT = {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
} as const;

export const VIBE_SHORT_DATE_FORMAT = {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
} as const;

export function parseVibeFilter(
  value: string | string[] | undefined,
): VibeFilter {
  return VIBE_CATEGORY_IDS.find((id) => id === value) ?? "all";
}

export function parseVibeTimeFilter(
  value: string | string[] | undefined,
): VibeTimeFilter {
  return (
    VIBE_TIME_FILTERS.find((filter) => filter === value) ??
    DEFAULT_VIBE_TIME_FILTER
  );
}

export function getVibeToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Atlantic/Cape_Verde",
  }).format(now);
}
export function isPastVibeDate(
  date: string,
  today: string = getVibeToday(),
): boolean {
  return date < today;
}
export function parseVibeDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function addDays(date: string, days: number): string {
  const result = parseVibeDate(date);
  result.setUTCDate(result.getUTCDate() + days);

  return result.toISOString().slice(0, 10);
}

export function getVibeDateRange(
  filter: VibeTimeFilter,
  today: string,
): VibeDateRange {
  switch (filter) {
    case "today":
      return { from: today, to: today };
    case "tomorrow": {
      const tomorrow = addDays(today, 1);
      return { from: tomorrow, to: tomorrow };
    }
    case "weekend": {
      const day = parseVibeDate(today).getUTCDay();

      if (day === 0) {
        return { from: today, to: today };
      }

      const saturday = addDays(today, 6 - day);
      return { from: saturday, to: addDays(saturday, 1) };
    }
    case "week": {
      const daysSinceMonday = (parseVibeDate(today).getUTCDay() + 6) % 7;
      const monday = addDays(today, -daysSinceMonday);
      return { from: monday, to: addDays(monday, 6) };
    }
    case "upcoming":
      return { from: today, to: null };
  }
}

export function filterVibeEvents(
  events: VibeEvent[],
  { category, time, today }: VibeQuery & { today: string },
): VibeEvent[] {
  const { from, to } = getVibeDateRange(time, today);

  return events
    .filter(
      (event) =>
        (category === "all" || event.category === category) &&
        (getVibeEndDate(event) ?? event.date) >= from &&
        (to === null || event.date <= to),
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );
}

export function buildVibeHref({
  category,
  time,
  city = DEFAULT_CITY,
}: VibeQuery & { city?: CityId }): string {
  const params = new URLSearchParams();

  if (city !== DEFAULT_CITY) {
    params.set("city", city);
  }

  if (category !== "all") {
    params.set("category", category);
  }

  if (time !== DEFAULT_VIBE_TIME_FILTER) {
    params.set("when", time);
  }

  const query = params.toString();

  return query ? `/vibe?${query}` : "/vibe";
}

export function getVibeEventById(
  events: VibeEvent[],
  id: string,
): VibeEvent | undefined {
  return events.find((event) => event.id === id);
}
const CATEGORY_BY_API_CATEGORY: Record<ApiEventCategory, VibeCategoryId> = {
  LIVE_MUSIC: "live-music",
  EVENTS: "events",
  NIGHTLIFE: "nightlife",
};

const FALLBACK_IMAGE_BY_CATEGORY: Record<VibeCategoryId, string> = {
  "live-music": "/image/vibe/live-music.jpg",
  events: "/image/vibe/events.png",
  nightlife: "/image/vibe/nightlife.jpg",
};

export function mapApiEvent(event: ApiEvent, locale?: string): VibeEvent {
  const translation = locale ? event.translations?.[locale] : undefined;
  const category = CATEGORY_BY_API_CATEGORY[event.category];
  const { venueName, venueAddress, venueMapUrl, bookingWhatsapp, endDate } =
    event;
  const { latitude, longitude } = event;
  const mapUrl =
    latitude != null && longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
      : venueMapUrl;
  return {
    id: event.id,
    category,
    city: CITY_IDS.find((city) => city === event.city) ?? DEFAULT_CITY,
    title: translation?.title || event.title,
    description: translation?.description || event.description || "",
    date: event.eventDate,
    location: event.location,
    time: event.startTime,
    ...(event.endTime ? { endTime: event.endTime } : {}),
    ...(venueName ? { venueName } : {}),
    image: event.image ?? FALLBACK_IMAGE_BY_CATEGORY[category],
    tickets: event.tickets,
    highlights: event.highlights,
    policy: event.policy,
    ...(endDate ? { endDate } : {}),
    ...(venueName && venueAddress && mapUrl
      ? { venue: { name: venueName, address: venueAddress, mapUrl } }
      : {}),
    ...(bookingWhatsapp ? { booking: { whatsapp: bookingWhatsapp } } : {}),
  };
}
const CAPE_VERDE_UTC_OFFSET = "-01:00";

export type VibeCountdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getVibeEventStart(date: string, time: string): number {
  return new Date(`${date}T${time}:00${CAPE_VERDE_UTC_OFFSET}`).getTime();
}

export function getVibeCountdown(
  start: number,
  now: number,
): VibeCountdown | null {
  const remaining = start - now;

  if (remaining <= 0) {
    return null;
  }

  const totalSeconds = Math.floor(remaining / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function getVibeEndDate({
  date,
  endDate,
  time,
  endTime,
}: VibeEvent): string | undefined {
  if (endDate && endDate !== date) return endDate;

  return endTime && endTime < time ? addDays(date, 1) : undefined;
}

export function formatVibeSchedule(
  event: VibeEvent,
  formatDate: (date: string) => string,
): string {
  const { date, time, endTime } = event;
  const endDate = getVibeEndDate(event);
  const start = `${formatDate(date)} · ${time}`;

  if (!endTime) {
    return endDate
      ? `${formatDate(date)} – ${formatDate(endDate)} · ${time}`
      : start;
  }

  return endDate
    ? `${start} – ${formatDate(endDate)} · ${endTime}`
    : `${start} – ${endTime}`;
}

export function getVibeLocation({
  venueName,
  venue: venueInfo,
  location,
}: VibeEvent): string {
  const venue = (venueName || venueInfo?.name)?.trim();
  const area = location.trim();
  const isRepeated = area
    .split(",")
    .some((part) => part.trim().toLowerCase() === venue?.toLowerCase());

  return venue && !isRepeated ? `${venue}, ${area}` : area;
}

const TICKET_LABEL_ALIASES = {
  adult: [
    "adult",
    "adults",
    "adulto",
    "adultos",
    "adulte",
    "adultes",
    "erwachsene",
    "erwachsener",
    "voksen",
    "voksne",
    "adultu",
  ],
  child: [
    "child",
    "children",
    "kid",
    "kids",
    "crianca",
    "criancas",
    "enfant",
    "enfants",
    "kind",
    "kinder",
    "nino",
    "ninos",
    "barn",
    "mininu",
  ],
} as const;

export type TicketLabelKey = keyof typeof TICKET_LABEL_ALIASES;

export function getTicketLabelKey(name: string): TicketLabelKey | undefined {
  const normalized = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

  return (Object.keys(TICKET_LABEL_ALIASES) as TicketLabelKey[]).find((key) =>
    (TICKET_LABEL_ALIASES[key] as readonly string[]).includes(normalized),
  );
}