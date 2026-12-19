import { describe, expect, it } from "vitest";

import type { RestaurantItem } from "@/mocks/restaurants";
import { filterRestaurants } from "@/utils/restaurant";

const item = (overrides: Partial<RestaurantItem>): RestaurantItem => ({
  id: "a",
  name: "A",
  city: "mindelo",
  location: "",
  area: "",
  cuisines: [],
  hours: "",
  href: "/restaurants/a",
  image: "/image.jpg",
  rating: 0,
  reviewCount: 0,
  services: [],
  isFeatured: false,
  isPopular: false,
  ...overrides,
});

const inArea = (restaurant: RestaurantItem, area: string) =>
  filterRestaurants([restaurant], [], { q: "", area, cuisine: "" }).length === 1;

describe("area filter", () => {
  it("matches an area named in the address", () => {
    const restaurant = item({ location: "Praia da Laginha, Mindelo" });

    expect(inArea(restaurant, "laginha")).toBe(true);
    expect(inArea(restaurant, "mindelo")).toBe(true);
    expect(inArea(restaurant, "calhau")).toBe(false);
  });

  it("ignores accents and hyphens", () => {
    expect(inArea(item({ location: "Baía das Gatas" }), "baia-das-gatas")).toBe(
      true,
    );
  });

  it("still matches the area field of a restaurant", () => {
    expect(inArea(item({ area: "calhau", location: "Somewhere" }), "calhau")).toBe(
      true,
    );
  });
});