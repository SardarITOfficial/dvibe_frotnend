import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/partnerClient";
import {
  getRestaurant,
  getRestaurantMenu,
  getRestaurants,
  searchRestaurants,
} from "@/lib/api/restaurants";
import type { ApiRestaurant } from "@/types";

const api = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/partnerClient", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/api/partnerClient")>();

  return { ...actual, request: ({ url }: { url: string }) => api(url) };
});

vi.mock("@/lib/api/publicClient", () => ({
  fetchApi: (path: string) => api(path),
}));

const restaurant = (id: string, name: string): ApiRestaurant => ({
  id,
  name,
  description: null,
  address: "Mindelo",
  latitude: null,
  longitude: null,
  whatsappNumber: null,
  openingHours: null,
  coverImage: null,
  logo: null,
  takeawayEnabled: true,
  categories: ["pizza"],
});

const noFilters = { q: "", area: "", cuisine: "" };

describe("restaurants api", () => {
  beforeEach(() => {
    api.mockReset();
    api.mockImplementation(async (path: string) => {
      if (path === "/restaurants") {
        return [restaurant("r1", "Pizzar"), restaurant("r2", "Casa")];
      }
      if (path === "/restaurants/r1/menu") {
        return [
          {
            id: "c1",
            name: "Pizzas",
            items: [
              {
                id: "i1",
                name: "Margherita",
                description: null,
                price: "600.00",
                image: null,
              },
            ],
          },
        ];
      }

      throw new ApiError(404, "missing");
    });
  });

  it("lists restaurants without requesting their menus", async () => {
    const restaurants = await getRestaurants();

    expect(restaurants.map(({ id }) => id)).toEqual(["r1", "r2"]);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("filters by cuisine without loading menus when there is no search term", async () => {
    const results = await searchRestaurants({ ...noFilters, cuisine: "burger" });

    expect(results).toEqual([]);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("finds a restaurant by one of its dishes", async () => {
    const results = await searchRestaurants({ ...noFilters, q: "margherita" });

    expect(results.map(({ id }) => id)).toEqual(["r1"]);
  });

  it("finds a restaurant by name", async () => {
    const results = await searchRestaurants({ ...noFilters, q: "casa" });

    expect(results.map(({ id }) => id)).toEqual(["r2"]);
  });

  it("returns undefined for an unknown restaurant or menu", async () => {
    await expect(getRestaurant("nope")).resolves.toBeUndefined();
    await expect(getRestaurantMenu("nope")).resolves.toBeUndefined();
  });

  it("rethrows errors other than 404", async () => {
    api.mockRejectedValue(new ApiError(500, "boom"));

    await expect(getRestaurant("r1")).rejects.toBeInstanceOf(ApiError);
  });
});