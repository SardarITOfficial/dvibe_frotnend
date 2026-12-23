import * as yup from "yup";

import { isImageReference } from "@/utils/admin";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const WHATSAPP_PATTERN = /^\+?[\d\s]{7,20}$/;

const imageSchema = () =>
  yup
    .string()
    .trim()
    .test(
      "image-reference",
      "image",
      (value) => !value || isImageReference(value),
    );

const rowsHave =
  (keys: readonly string[]) =>
  (rows: unknown[] | undefined): boolean =>
    (rows ?? []).every(
      (row) =>
        typeof row === "object" &&
        row !== null &&
        keys.every((key) => {
          const value: unknown = Reflect.get(row, key);
          return typeof value === "string" && value.trim() !== "";
        }),
    );

export const adminEventSchema = yup.object({
  title: yup.string().trim().required(),
  location: yup.string().trim().required(),
  eventDate: yup.string().required(),
  endDate: yup
    .string()
    .nullable()
    .test(
      "not-before-start",
      "endDate",
      (value, { parent }) => !value || value >= parent.eventDate,
    ),
  startTime: yup.string().matches(TIME_PATTERN).required(),
  endTime: yup.string().nullable().matches(TIME_PATTERN),
  image: imageSchema().nullable(),
  venueName: yup
    .string()
    .nullable()
    .test("venue-complete", "venueName", (value, { parent }) => {
      const parts = [value, parent.venueAddress, parent.venueMapUrl];
      return parts.every(Boolean) || !parts.some(Boolean);
    }),
  venueMapUrl: yup.string().nullable().url(),
  bookingWhatsapp: yup.string().nullable().matches(WHATSAPP_PATTERN),
  tickets: yup
    .array()
    .test("rows-complete", "tickets", rowsHave(["name", "price"]))
    .test("valid-eur", "tickets", (rows) =>
      (rows ?? []).every((row) => {
        const value: unknown = Reflect.get(Object(row), "priceEur");
        return value === undefined || Number.isFinite(value);
      }),
    ),
  highlights: yup
    .array()
    .test("rows-complete", "highlights", rowsHave(["title", "description"])),
  policy: yup
    .array()
    .test("rows-complete", "policy", rowsHave(["title", "text"])),
});

export const adminSunsetSpotSchema = yup.object({
  name: yup.string().trim().required(),
  location: yup.string().trim().required(),
  bestTime: yup.string().matches(TIME_PATTERN).required(),
  image: imageSchema().required(),
  mapUrl: yup.string().trim().url().required(),
  sortOrder: yup.number().integer().min(0).required(),
});

export const adminBeachSchema = yup.object({
  name: yup.string().trim().required(),
  location: yup.string().trim().required(),
  image: imageSchema().required(),
  mapUrl: yup.string().trim().url().required(),
  sortOrder: yup.number().integer().min(0).required(),
});

export const adminRestaurantSchema = yup.object({
  name: yup.string().trim().required(),
  address: yup.string().trim().required(),
  phone: yup.string().trim().required(),
  whatsappNumber: yup
    .string()
    .trim()
    .matches(/^\+?[\d\s()-]{7,20}$/, { excludeEmptyString: true }),
  logo: imageSchema(),
  coverImage: imageSchema(),
});
