import type {
  CreatePartnerCategoryInput,
  CreatePartnerItemInput,
  PartnerCategoryInput,
  PartnerItemInput,
  PartnerMenuCategory,
  PartnerMenuItem,
} from "@/types";

import { ApiError, request } from "./partnerClient";

export async function getPartnerMenu(): Promise<PartnerMenuCategory[] | null> {
  try {
    return await request<PartnerMenuCategory[]>({
      url: "/partner/menu",
      method: "GET",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function createPartnerCategory(input: CreatePartnerCategoryInput) {
  return request<PartnerMenuCategory>({
    url: "/partner/menu/categories",
    method: "POST",
    data: input,
  });
}

export function updatePartnerCategory(id: string, input: PartnerCategoryInput) {
  return request<PartnerMenuCategory>({
    url: `/partner/menu/categories/${id}`,
    method: "PUT",
    data: input,
  });
}

export function deletePartnerCategory(id: string) {
  return request<null>({
    url: `/partner/menu/categories/${id}`,
    method: "DELETE",
  });
}

export function createPartnerItem(input: CreatePartnerItemInput) {
  return request<PartnerMenuItem>({
    url: "/partner/menu/items",
    method: "POST",
    data: input,
  });
}

export function updatePartnerItem(id: string, input: PartnerItemInput) {
  return request<PartnerMenuItem>({
    url: `/partner/menu/items/${id}`,
    method: "PUT",
    data: input,
  });
}

export function deletePartnerItem(id: string) {
  return request<null>({
    url: `/partner/menu/items/${id}`,
    method: "DELETE",
  });
}

export function setPartnerItemAvailability(id: string, isAvailable: boolean) {
  return request<PartnerMenuItem>({
    url: `/partner/menu/items/${id}/availability`,
    method: "PATCH",
    data: { isAvailable },
  });
}