import { DEFAULT_CITY } from "@/constants/locations";
import type { RestaurantItem, RestaurantService } from "@/mocks/restaurants";
import type {
  ApiMenuCategory,
  ApiRestaurant,
  ApiReviewSummary,
  RestaurantMenu,
} from "@/types";

const FALLBACK_RESTAURANT_IMAGE = "/image/restaurants/restaurants1.webp";

export function formatOpeningHours(openingHours: unknown): string {
  if (typeof openingHours !== "object" || openingHours === null) return "";

  const first = Object.values(openingHours).find(
    (value): value is string => typeof value === "string" && value.trim() !== "",
  );

  return first ?? "";
}

export function toRestaurantItem(
  restaurant: ApiRestaurant,
  summary?: ApiReviewSummary,
): RestaurantItem {
  const services: RestaurantService[] = [];

  if (restaurant.takeawayEnabled) services.push("takeaway");
  if (restaurant.whatsappNumber) services.push("reservation");

  const hasCoordinates =
    restaurant.latitude !== null && restaurant.longitude !== null;

  return {
    id: restaurant.id,
    name: restaurant.name,
    city: DEFAULT_CITY,
    location: restaurant.address,
    area: "",
    cuisines: restaurant.categories,
    hours: formatOpeningHours(restaurant.openingHours),
    href: `/restaurants/${restaurant.id}`,
    image: restaurant.coverImage ?? FALLBACK_RESTAURANT_IMAGE,
    rating: summary?.average ?? 0,
    reviewCount: summary?.count ?? 0,
    services,
    isFeatured: false,
    isPopular: false,
    description: restaurant.description ?? "",
    ...(restaurant.logo ? { logo: restaurant.logo } : {}),
    ...(restaurant.coverImage ? { cover: restaurant.coverImage } : {}),
    ...(hasCoordinates
      ? {
          mapUrl: `https://www.google.com/maps/search/?api=1&query=${restaurant.latitude},${restaurant.longitude}`,
        }
      : {}),
  };
}

export function toRestaurantMenu(
  restaurant: Pick<ApiRestaurant, "id" | "whatsappNumber">,
  categories: ApiMenuCategory[],
  locale?: string,
): RestaurantMenu {
  return {
    restaurantId: restaurant.id,
    whatsapp: restaurant.whatsappNumber ?? "",
    categories: categories.map((category) => ({
      id: category.id,
      name: category.translations?.[locale ?? ""]?.name || category.name,
      items: category.items.map((item) => {
        const translation = item.translations?.[locale ?? ""];

        return {
          id: item.id,
          name: translation?.name || item.name,
          description: translation?.description || (item.description ?? ""),
          price: Number(item.price),
          isAvailable: true,
          ...(item.image ? { image: item.image } : {}),
        };
      }),
    })),
  };
}