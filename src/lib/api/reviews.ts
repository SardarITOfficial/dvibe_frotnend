import type { RestaurantReviews } from "@/types/review";

import { fetchApi } from "./publicClient";

const REVIEWS_LIMIT = 10;

export async function getRestaurantReviews(
  restaurantId: string,
): Promise<RestaurantReviews | null> {
  try {
    return await fetchApi<RestaurantReviews>(
      `/restaurants/${encodeURIComponent(restaurantId)}/reviews?limit=${REVIEWS_LIMIT}`,
    );
  } catch {
    return null;
  }
}