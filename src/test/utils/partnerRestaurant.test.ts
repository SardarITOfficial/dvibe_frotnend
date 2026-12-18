import { describe, expect, it } from "vitest";

import {
  buildOpeningHours,
  buildRestaurantPayload,
  getInvalidHourDays,
  parseOpeningHours,
  type WeekHours,
} from "@/utils/partnerRestaurant";

const emptyWeek = parseOpeningHours(null);

function withDay(day: keyof WeekHours, open: string, close: string): WeekHours {
  return { ...emptyWeek, [day]: [{ open, close }] };
}

describe("partner opening hours", () => {
  it("parses stored ranges into open and close times", () => {
    const week = parseOpeningHours({ mon: "09:00-22:00" });

    expect(week.mon).toEqual([{ open: "09:00", close: "22:00" }]);
    expect(week.tue).toEqual([{ open: "", close: "" }]);
  });

  it("keeps several periods in one day", () => {
    const hours = { mon: "12:00-15:00,19:00-23:00" };

    expect(buildOpeningHours(parseOpeningHours(hours))).toEqual(hours);
  });

  it("builds only the days that have both times", () => {
    expect(buildOpeningHours(withDay("fri", "14:00", "23:00"))).toEqual({
      fri: "14:00-23:00",
    });
  });

  it("returns null when no day is set", () => {
    expect(buildOpeningHours(emptyWeek)).toBeNull();
  });

  it("flags days with only one time", () => {
    expect(getInvalidHourDays(withDay("sat", "10:00", ""))).toEqual(["sat"]);
  });
});

describe("buildRestaurantPayload", () => {
  const values = {
    name: " Spice Garden ",
    description: "",
    address: "Rua 1",
    phone: "+2381234567",
    whatsappNumber: "",
    email: "",
    latitude: "16.88",
    longitude: "",
    priceLevel: "",
  };
  const options = { takeawayEnabled: true, categories: ["pizza"] };

  it("trims required fields and nulls empty optional ones", () => {
    const payload = buildRestaurantPayload(values, emptyWeek, options);

    expect(payload.name).toBe("Spice Garden");
    expect(payload.description).toBeNull();
    expect(payload.whatsappNumber).toBeNull();
    expect(payload.latitude).toBe(16.88);
    expect(payload.longitude).toBeNull();
    expect(payload.openingHours).toBeNull();
    expect(payload.priceLevel).toBeNull();
  });

  it("passes takeaway and categories through", () => {
    const payload = buildRestaurantPayload(values, emptyWeek, options);

    expect(payload.takeawayEnabled).toBe(true);
    expect(payload.categories).toEqual(["pizza"]);
  });
});
