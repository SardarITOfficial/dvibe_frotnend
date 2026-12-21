import type { PartnerRestaurant } from "./partnerRestaurant";
import type { PartnerMenuCategory, PartnerMenuItem } from "./partnerMenu";

export type AdminRestaurantDetail = AdminRestaurant & {
  photos: { id: string; media: { url: string } }[];
  menuCategories: (Omit<PartnerMenuCategory, "items"> & {
    items: (PartnerMenuItem & { media: { url: string }[] })[];
  })[];
};
export type AdminRestaurant = PartnerRestaurant & {
  owner: { name: string; email: string };
};

export type AdminRestaurantList = {
  restaurants: AdminRestaurant[];
  total: number;
};