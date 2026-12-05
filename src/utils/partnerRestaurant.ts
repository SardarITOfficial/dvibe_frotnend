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
export type WeekHours = Record<WeekDay, DayHours>;

export const RESTAURANT_FORM_FIELDS = [
  "name",
  "description",
  "address",
  "phone",
  "whatsappNumber",
  "email",
  "latitude",
  "longitude",
] as const;

export type RestaurantFormValues = Record<
  (typeof RESTAURANT_FORM_FIELDS)[number],
  string
>;

const RANGE = /^(\d{2}:\d{2})-(\d{2}:\d{2})$/;

export function parseOpeningHours(
  hours: PartnerOpeningHours | null,
): WeekHours {
  return Object.fromEntries(
    WEEK_DAYS.map((day) => {
      const match = hours?.[day]?.match(RANGE);
      return [day, { open: match?.[1] ?? "", close: match?.[2] ?? "" }];
    }),
  ) as WeekHours;
}

export function getInvalidHourDays(week: WeekHours): WeekDay[] {
  return WEEK_DAYS.filter(
    (day) => Boolean(week[day].open) !== Boolean(week[day].close),
  );
}

export function buildOpeningHours(
  week: WeekHours,
): PartnerOpeningHours | null {
  const entries = WEEK_DAYS.filter(
    (day) => week[day].open && week[day].close,
  ).map((day) => [day, `${week[day].open}-${week[day].close}`]);

  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

export function readRestaurantForm(data: FormData) {
  const values = Object.fromEntries(
    RESTAURANT_FORM_FIELDS.map((field) => [field, String(data.get(field) ?? "")]),
  ) as RestaurantFormValues;

  const week = Object.fromEntries(
    WEEK_DAYS.map((day) => [
      day,
      {
        open: String(data.get(`hours-${day}-open`) ?? ""),
        close: String(data.get(`hours-${day}-close`) ?? ""),
      },
    ]),
  ) as WeekHours;

  return { values, week };
}

export function buildRestaurantPayload(
  values: RestaurantFormValues,
  week: WeekHours,
): CreatePartnerRestaurantInput {
  const optional = (value: string) => value.trim() || null;
  const coordinate = (value: string) =>
    value.trim() === "" ? null : Number(value);

  return {
    name: values.name.trim(),
    address: values.address.trim(),
    phone: values.phone.trim(),
    description: optional(values.description),
    whatsappNumber: optional(values.whatsappNumber),
    email: optional(values.email),
    latitude: coordinate(values.latitude),
    longitude: coordinate(values.longitude),
    openingHours: buildOpeningHours(week),
  };
}