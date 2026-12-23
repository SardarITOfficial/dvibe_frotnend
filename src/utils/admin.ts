import {
  EVENT_CATEGORY_IDS,
  EVENT_STATUS_IDS,
  SUNSET_STATUS_IDS,
} from "@/constants/admin";
import type {
  AdminEvent,
  AdminEventInput,
  AdminSunsetSpotInput,
} from "@/types";
import { TRANSLATION_LOCALES } from "@/constants/partnerMenu";
export type TicketRow = {
  name: string;
  price: string;
  priceEur: string;
  description: string;
};
export type HighlightRow = { title: string; description: string };
export type PolicyRow = { title: string; text: string };

export type EventRows = {
  tickets: TicketRow[];
  highlights: HighlightRow[];
  policy: PolicyRow[];
};

export const EMPTY_TICKET: TicketRow = {
  name: "",
  price: "",
  priceEur: "",
  description: "",
};
export const EMPTY_HIGHLIGHT: HighlightRow = { title: "", description: "" };
export const EMPTY_POLICY: PolicyRow = { title: "", text: "" };

export const EMPTY_EVENT_LISTS: Pick<
  AdminEvent,
  "tickets" | "highlights" | "policy"
> = { tickets: [], highlights: [], policy: [] };

const readText = (data: FormData, name: string) =>
  String(data.get(name) ?? "").trim();

const readOptional = (data: FormData, name: string) =>
  readText(data, name) || null;

export function isImageReference(value: string): boolean {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

export function toEventRows({
  tickets,
  highlights,
  policy,
}: Pick<AdminEvent, "tickets" | "highlights" | "policy">): EventRows {
  return {
    tickets: tickets.map(({ name, price, priceEur, description }) => ({
      name,
      price,
      priceEur: priceEur == null ? "" : String(priceEur),
      description: description ?? "",
    })),
    highlights,
    policy,
  };
}
function parseEurInput(value: string): number {
  return /^\d+([.,]\d{1,2})?$/.test(value)
    ? Number(value.replace(",", "."))
    : Number.NaN;
}
function buildTickets(rows: TicketRow[]): AdminEventInput["tickets"] {
  return rows
    .filter(({ name, price }) => name.trim() || price.trim())
    .map(({ name, price, priceEur, description }) => {
      const eur = priceEur.trim();

      return {
        name: name.trim(),
        price: price.trim(),
        ...(eur ? { priceEur: parseEurInput(eur) } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
      };
    });
}

function buildHighlights(rows: HighlightRow[]): AdminEventInput["highlights"] {
  return rows
    .filter(({ title, description }) => title.trim() || description.trim())
    .map(({ title, description }) => ({
      title: title.trim(),
      description: description.trim(),
    }));
}

function buildPolicy(rows: PolicyRow[]): AdminEventInput["policy"] {
  return rows
    .filter(({ title, text }) => title.trim() || text.trim())
    .map(({ title, text }) => ({ title: title.trim(), text: text.trim() }));
}
function readEventTranslations(
  data: FormData,
): Pick<AdminEventInput, "translations"> {
  if (!TRANSLATION_LOCALES.some((locale) => data.has(`title-${locale}`))) {
    return {};
  }

  return {
    translations: Object.fromEntries(
      TRANSLATION_LOCALES.flatMap((locale) => {
        const title = readText(data, `title-${locale}`);
        const description = readText(data, `description-${locale}`);

        if (!title && !description) return [];

        return [
          [
            locale,
            {
              ...(title && { title }),
              ...(description && { description }),
            },
          ],
        ];
      }),
    ),
  };
}
export function buildEventPayload(
  data: FormData,
  rows: EventRows,
): AdminEventInput {
  const category = readText(data, "category");
  const status = readText(data, "status");

  return {
    title: readText(data, "title"),
    description: readOptional(data, "description"),
    ...readEventTranslations(data),
    location: readText(data, "location"),
    eventDate: readText(data, "eventDate"),
    endDate: readOptional(data, "endDate"),
    startTime: readText(data, "startTime"),
    endTime: readOptional(data, "endTime"),
    image: readOptional(data, "image"),
    category: EVENT_CATEGORY_IDS.find((id) => id === category) ?? "EVENTS",
    city: readText(data, "city"),
    venueName: readOptional(data, "venueName"),
    venueAddress: readOptional(data, "venueAddress"),
    venueMapUrl: readOptional(data, "venueMapUrl"),
    bookingWhatsapp: readOptional(data, "bookingWhatsapp"),
    tickets: buildTickets(rows.tickets),
    highlights: buildHighlights(rows.highlights),
    policy: buildPolicy(rows.policy),
    status: EVENT_STATUS_IDS.find((id) => id === status) ?? "PUBLISHED",
  };
}

export function buildSunsetSpotPayload(data: FormData): AdminSunsetSpotInput {
  const status = readText(data, "status");
  const sortOrder = readText(data, "sortOrder");

  return {
    name: readText(data, "name"),
    description: readOptional(data, "description"),
    location: readText(data, "location"),
    bestTime: readText(data, "bestTime"),
    image: readText(data, "image"),
    mapUrl: readText(data, "mapUrl"),
    status: SUNSET_STATUS_IDS.find((id) => id === status) ?? "PUBLISHED",
    sortOrder: sortOrder === "" ? 0 : Number(sortOrder),
  };
}
