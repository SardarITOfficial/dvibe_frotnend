import type {
  AdminRestaurant,
  AdminRestaurantList,
  AdminRestaurantDetail,
} from "@/types/adminRestaurant";
import type { PartnerRestaurantStatus } from "@/types/partnerRestaurant";

import { request } from "./partnerClient";

export function getAdminRestaurants(params: {
  search?: string | undefined;
  status?: PartnerRestaurantStatus | undefined;
  limit: number;
  offset: number;
}) {
  return request<AdminRestaurantList>({
    url: "/admin/restaurants",
    method: "GET",
    params,
  });
}

export function updateAdminRestaurantStatus(
  id: string,
  status: PartnerRestaurantStatus,
) {
  return request<AdminRestaurant>({
    url: `/admin/restaurants/${id}/status`,
    method: "PATCH",
    data: { status },
  });
}

export function getAdminRestaurant(id: string) {
  return request<AdminRestaurantDetail>({
    url: `/admin/restaurants/${id}`,
    method: "GET",
  });
}

export type AdminRestaurantInput = {
  name: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  logo: string;
  coverImage: string;
};

export function updateAdminRestaurant(id: string, data: AdminRestaurantInput) {
  return request<AdminRestaurant>({
    url: `/admin/restaurants/${id}`,
    method: "PATCH",
    data,
  });
}
