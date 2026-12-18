import { describe, expect, it } from "vitest";

import type { ApiRestaurant } from "@/types";
import {
  formatOpeningHours,
  toRestaurantItem,
  toRestaurantMenu,
} from "@/utils/restaurantApi";

const restaurant: ApiRestaurant = {
  id: "r1",
  name: "Casa",
  description: null,
  address: "Mindelo",
  latitude: 16.88,
  longitude: -24.99,
  whatsappNumber: "+238 000 00 01",
  openingHours: { monday: "10:00-22:00" },
  coverImage: null,
  logo: null,
  takeawayEnabled: true,
  categories: ["pizza"],
};

describe("restaurantApi mappers", () => {
  it("formats opening hours from the first non-empty day", () => {
    expect(formatOpeningHours({ monday: "", tuesday: "09:00-18:00" })).toBe(
      "09:00-18:00",
    );
    expect(formatOpeningHours(null)).toBe("");
  });

  it("maps a restaurant with rating, services and map link", () => {
    const item = toRestaurantItem(restaurant, { average: 4.5, count: 3 });

    expect(item).toMatchObject({
      id: "r1",
      location: "Mindelo",
      hours: "10:00-22:00",
      rating: 4.5,
      reviewCount: 3,
      services: ["takeaway", "reservation"],
      description: "",
    });
    expect(item.mapUrl).toContain("16.88,-24.99");
  });

  it("defaults the rating and skips services that are not offered", () => {
    const item = toRestaurantItem({
      ...restaurant,
      takeawayEnabled: false,
      whatsappNumber: null,
      latitude: null,
    });

    expect(item.rating).toBe(0);
    expect(item.services).toEqual([]);
    expect(item.mapUrl).toBeUndefined();
  });

  it("maps the menu with numeric prices and available items", () => {
    const menu = toRestaurantMenu(restaurant, [
      {
        id: "c1",
        name: "Pizzas",
        items: [
          { id: "i1", name: "Margherita", description: null, price: "600.00", image: null },
        ],
      },
    ]);

    expect(menu.whatsapp).toBe("+238 000 00 01");
    expect(menu.categories[0].items[0]).toEqual({
      id: "i1",
      name: "Margherita",
      description: "",
      price: 600,
      isAvailable: true,
    });
  });
});