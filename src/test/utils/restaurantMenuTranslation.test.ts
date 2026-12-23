import { describe, expect, it } from "vitest";

import { toRestaurantMenu } from "@/utils/restaurantApi";

const categories = [
  {
    id: "c1",
    name: "Soups",
    translations: { pt: { name: "Sopas" } },
    items: [
      {
        id: "i1",
        name: "Tomato soup",
        description: "Hot soup",
        translations: { pt: { name: "Sopa de tomate" } },
        price: "5.50",
        image: null,
      },
    ],
  },
];

describe("toRestaurantMenu translations", () => {
  it("uses the saved translation and falls back to the original", () => {
    const menu = toRestaurantMenu(
      { id: "r1", whatsappNumber: null },
      categories,
      "pt",
    );

    expect(menu.categories[0].name).toBe("Sopas");
    expect(menu.categories[0].items[0].name).toBe("Sopa de tomate");
    expect(menu.categories[0].items[0].description).toBe("Hot soup");
  });
});