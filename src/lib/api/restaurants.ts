import { ApiError, request } from "@/lib/api/partnerClient";
import { fetchApi } from "@/lib/api/publicClient";
import { RESTAURANT_MENUS } from "@/mocks/restaurantMenus";
import { RESTAURANTS_CONFIG } from "@/mocks/restaurants";
import type { RestaurantItem } from "@/mocks/restaurants";
import type {
  ApiMenuCategory,
  ApiRestaurant,
  ApiReviewSummary,
  RestaurantFilters,
  RestaurantMenu,
} from "@/types";
import { filterRestaurants } from "@/utils/restaurant";
import { toRestaurantItem, toRestaurantMenu } from "@/utils/restaurantApi";

const get = <T>(path: string): Promise<T> =>
  typeof window === "undefined"
    ? fetchApi<T>(path)
    : request<T>({ url: path, method: "GET" });

async function getOrUndefined<T>(path: string): Promise<T | undefined> {
  try {
    return await get<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

export async function getRestaurants() {
  return RESTAURANTS_CONFIG.restaurants;
}

export async function getRestaurant(
  id: string,
): Promise<RestaurantItem | undefined> {
  const [restaurant, reviews] = await Promise.all([
    getOrUndefined<ApiRestaurant>(`/restaurants/${id}`),
    getOrUndefined<{ summary: ApiReviewSummary }>(
      `/restaurants/${id}/reviews?limit=1`,
    ),
  ]);

  if (!restaurant) return undefined;

  return toRestaurantItem(restaurant, reviews?.summary);
}

export async function searchRestaurants(filters: RestaurantFilters) {
  return filterRestaurants(
    RESTAURANTS_CONFIG.restaurants,
    RESTAURANT_MENUS,
    filters,
  );
}

export async function getRestaurantMenu(
  restaurantId: string,
): Promise<RestaurantMenu | undefined> {
  const [restaurant, categories] = await Promise.all([
    getOrUndefined<ApiRestaurant>(`/restaurants/${restaurantId}`),
    getOrUndefined<ApiMenuCategory[]>(`/restaurants/${restaurantId}/menu`),
  ]);

  if (!restaurant || !categories) return undefined;

  return toRestaurantMenu(restaurant, categories);
}