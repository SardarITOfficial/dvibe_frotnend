import type {
  CreatePartnerRestaurantInput,
  PartnerMedia,
  PartnerPhoto,
  PartnerRestaurant,
  PartnerRestaurantInput,
} from "@/types";

import { ApiError, request } from "./partnerClient";

export async function getPartnerRestaurant(): Promise<PartnerRestaurant | null> {
  try {
    return await request<PartnerRestaurant>({
      url: "/partner/restaurant",
      method: "GET",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function createPartnerRestaurant(input: CreatePartnerRestaurantInput) {
  return request<PartnerRestaurant>({
    url: "/partner/restaurant",
    method: "POST",
    data: input,
  });
}

export function updatePartnerRestaurant(input: PartnerRestaurantInput) {
  return request<PartnerRestaurant>({
    url: "/partner/restaurant",
    method: "PUT",
    data: input,
  });
}

export function updatePartnerRestaurantStatus(status: "OPEN" | "CLOSED") {
  return request<PartnerRestaurant>({
    url: "/partner/restaurant/status",
    method: "PATCH",
    data: { status },
  });
}

export function listPartnerPhotos() {
  return request<PartnerPhoto[]>({
    url: "/partner/restaurant/photos",
    method: "GET",
  });
}

export function uploadPartnerMedia(file: File, menuItemId?: string) {
  const body = new FormData();
  if (menuItemId) body.append("menuItemId", menuItemId);
  body.append("file", file);

  return request<PartnerMedia>({
    url: "/media/upload",
    method: "POST",
    data: body,
  });
}

export function addPartnerPhoto(mediaId: string) {
  return request<PartnerPhoto>({
    url: "/partner/restaurant/photos",
    method: "POST",
    data: { mediaId },
  });
}

export function deletePartnerMedia(mediaId: string) {
  return request<null>({ url: `/media/${mediaId}`, method: "DELETE" });
}

export async function removePartnerPhoto(photoId: string, mediaId: string) {
  await request<null>({
    url: `/partner/restaurant/photos/${photoId}`,
    method: "DELETE",
  });
  await deletePartnerMedia(mediaId);
}