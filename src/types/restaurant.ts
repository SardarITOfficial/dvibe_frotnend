import type { PartnerTranslations } from "./partnerMenu";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  isAvailable: boolean;
};

export type MenuCategory = {
  id: string;
  name: string;
  items: MenuItem[];
};

export type RestaurantMenu = {
  restaurantId: string;
  whatsapp: string;
  categories: MenuCategory[];
};

export type RestaurantFilters = {
  q: string;
  area: string;
  cuisine: string;
};

export type RestaurantSearchParams = {
  q?: string | string[];
  area?: string | string[];
  cuisine?: string | string[];
  page?: string | string[];
  city?: string | string[];
};

export type ApiRestaurant = {
  id: string;
  name: string;
  description: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  whatsappNumber: string | null;
  openingHours: unknown;
  coverImage: string | null;
  logo: string | null;
  takeawayEnabled: boolean;
  categories: string[];
};

export type ApiMenuCategory = {
  id: string;
  name: string;
  translations?: PartnerTranslations | null;
  items: {
    id: string;
    name: string;
    description: string | null;
    translations?: PartnerTranslations | null;
    price: string;
    image: string | null;
  }[];
};

export type ApiReviewSummary = { average: number; count: number };