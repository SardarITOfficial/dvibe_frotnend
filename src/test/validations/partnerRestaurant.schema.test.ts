import { describe, expect, it } from "vitest";

import { partnerRestaurantSchema } from "@/validations/partnerRestaurant.schema";

const valid = {
  name: "Spice Garden",
  description: "",
  address: "Rua 1",
  phone: "+2381234567",
  whatsappNumber: "",
  email: "",
  latitude: "",
  longitude: "",
};

describe("partnerRestaurantSchema", () => {
  it("accepts empty optional fields", () => {
    expect(partnerRestaurantSchema.isValidSync(valid)).toBe(true);
  });

  it("requires name, address and phone", () => {
    expect(partnerRestaurantSchema.isValidSync({ ...valid, name: "" })).toBe(false);
    expect(partnerRestaurantSchema.isValidSync({ ...valid, address: "" })).toBe(false);
    expect(partnerRestaurantSchema.isValidSync({ ...valid, phone: "" })).toBe(false);
  });

  it("rejects an invalid email", () => {
    expect(partnerRestaurantSchema.isValidSync({ ...valid, email: "nope" })).toBe(false);
  });

  it("rejects out-of-range or non-numeric coordinates", () => {
    expect(partnerRestaurantSchema.isValidSync({ ...valid, latitude: "91" })).toBe(false);
    expect(partnerRestaurantSchema.isValidSync({ ...valid, longitude: "abc" })).toBe(false);
  });
});