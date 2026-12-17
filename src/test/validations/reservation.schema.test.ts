import { describe, expect, it } from "vitest";

import { getTodayDateString } from "@/utils/taxi";
import { reservationSchema } from "@/validations/reservation.schema";

const valid = {
  name: "Sam",
  phone: "+238 991 23 45",
  note: "",
  date: getTodayDateString(),
  time: "19:30",
  guests: "4",
};

describe("reservationSchema", () => {
  it("accepts valid values", () => {
    expect(reservationSchema.isValidSync(valid)).toBe(true);
  });

  it("rejects past dates", () => {
    expect(reservationSchema.isValidSync({ ...valid, date: "2000-01-01" })).toBe(
      false,
    );
  });

  it("rejects dates more than 90 days ahead", () => {
    expect(reservationSchema.isValidSync({ ...valid, date: "2999-01-01" })).toBe(
      false,
    );
  });

  it.each(["0", "21", "2.5", "abc"])("rejects guests = %s", (guests) => {
    expect(reservationSchema.isValidSync({ ...valid, guests })).toBe(false);
  });

  it("rejects an invalid time", () => {
    expect(reservationSchema.isValidSync({ ...valid, time: "25:00" })).toBe(
      false,
    );
  });
});