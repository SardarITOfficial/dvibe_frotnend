import type {
  CreatePartnerRestaurantInput,
  PartnerOpeningHours,
} from "@/types";

export const WEEK_DAYS = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];
export type DayHours = { open: string; close: string };
export type WeekHours = Record<WeekDay, DayHours[]>;
export const RESTAURANT_CATEGORIES = [
  "seafood",
  "grilled",
  "cachupa",
  "localCuisine",
  "international",
  "petiscos",
  "pizza",
  "desserts",
  "vegetarian",
  "bar",
  "cafe",
  "fastFood",
  "drinks",
  "noStress",
  "capeVerdeanNight",
  "liveMusic",
  "cocktails",
  "seaView",
] as const;

export const PRICE_LEVELS = [1, 2, 3, 4] as const;

export type RestaurantOptions = {
  takeawayEnabled: boolean;
  categories: string[];
};
export const RESTAURANT_FORM_FIELDS = [
  "name",
  "description",
  "address",
  "phone",
  "whatsappNumber",
  "email",
  "latitude",
  "longitude",
  "priceLevel",
] as const;

export type RestaurantFormValues = Record<
  (typeof RESTAURANT_FORM_FIELDS)[number],
  string
>;

const RANGE = /^(\d{2}:\d{2})-(\d{2}:\d{2})$/;

function parseDayHours(value: string | undefined): DayHours[] {
  const periods = (value ?? "").split(",").flatMap((period) => {
    const match = period.trim().match(RANGE);
    return match ? [{ open: match[1], close: match[2] }] : [];
  });

  return periods.length > 0 ? periods : [{ open: "", close: "" }];
}

export function parseOpeningHours(
  hours: PartnerOpeningHours | null,
): WeekHours {
  return Object.fromEntries(
    WEEK_DAYS.map((day) => [day, parseDayHours(hours?.[day])]),
  ) as WeekHours;
}

export function getInvalidHourDays(week: WeekHours): WeekDay[] {
  return WEEK_DAYS.filter((day) =>
    week[day].some(({ open, close }) => Boolean(open) !== Boolean(close)),
  );
}

export function buildOpeningHours(week: WeekHours): PartnerOpeningHours | null {
  const entries = WEEK_DAYS.flatMap((day) => {
    const value = week[day]
      .filter(({ open, close }) => open && close)
      .map(({ open, close }) => `${open}-${close}`)
      .join(",");

    return value ? [[day, value]] : [];
  });

  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

export function readRestaurantForm(data: FormData) {
  const values = Object.fromEntries(
    RESTAURANT_FORM_FIELDS.map((field) => [
      field,
      String(data.get(field) ?? ""),
    ]),
  ) as RestaurantFormValues;

  const week = Object.fromEntries(
    WEEK_DAYS.map((day) => {
      const closes = data.getAll(`hours-${day}-close`);
      const periods = data.getAll(`hours-${day}-open`).map((open, index) => ({
        open: String(open),
        close: String(closes[index] ?? ""),
      }));

      return [day, periods];
    }),
  ) as WeekHours;

    const options: RestaurantOptions = {
    takeawayEnabled: data.get("takeawayEnabled") === "on",
    categories: data.getAll("categories").map(String),
  };

  return { values, week, options };
}

export function buildRestaurantPayload(
  values: RestaurantFormValues,
  week: WeekHours,
  options: RestaurantOptions,
): CreatePartnerRestaurantInput {
  const optional = (value: string) => value.trim() || null;
  const optionalNumber = (value: string) =>
    value.trim() === "" ? null : Number(value);

  return {
    name: values.name.trim(),
    address: values.address.trim(),
    phone: values.phone.trim(),
    description: optional(values.description),
    whatsappNumber: optional(values.whatsappNumber),
    email: optional(values.email),
    latitude: optionalNumber(values.latitude),
    longitude: optionalNumber(values.longitude),
    openingHours: buildOpeningHours(week),
    priceLevel: optionalNumber(values.priceLevel),
    ...options,
  };
}
