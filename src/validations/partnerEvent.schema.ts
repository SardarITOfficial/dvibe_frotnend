import * as yup from "yup";

import { adminEventSchema } from "@/validations/admin.schema";

export const partnerEventSchema = adminEventSchema
  .pick([
    "location",
    "endDate",
    "endTime",
    "image",
    "venueMapUrl",
    "bookingWhatsapp",
    "tickets",
    "highlights",
    "policy",
  ])
  .shape({
    title: yup.string().trim().required(),
    eventDate: yup.string().trim().required(),
    startTime: yup.string().trim().required(),
    capacity: yup
      .number()
      .transform((value, original) => (original === "" ? undefined : value))
      .integer()
      .min(1),
  });