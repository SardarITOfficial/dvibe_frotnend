import { string } from "yup";

import {
  RESERVATION_MAX_DAYS_AHEAD,
  RESERVATION_MAX_GUESTS,
} from "@/constants/reservation";
import { getTodayDateString } from "@/utils/taxi";

import { orderSchema } from "./order.schema";

function getMaxDateString() {
  const limit = new Date();
  limit.setDate(limit.getDate() + RESERVATION_MAX_DAYS_AHEAD);

  return getTodayDateString(limit);
}

export const reservationSchema = orderSchema.shape({
  date: string()
    .required()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .test("in-range", "Date out of range", (value) => {
      const date = value ?? "";

      return date >= getTodayDateString() && date <= getMaxDateString();
    }),
  time: string()
    .required()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  guests: string()
    .required()
    .test("guests-range", "Guests out of range", (value) => {
      const count = Number(value);

      return (
        Number.isInteger(count) && count >= 1 && count <= RESERVATION_MAX_GUESTS
      );
    }),
});