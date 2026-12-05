import type { AdminSunsetSpot, AdminSunsetSpotInput } from "@/types";

import { request } from "./partnerClient";

export function getAdminSunsetSpots() {
  return request<AdminSunsetSpot[]>({
    url: "/admin/sunset-spots",
    method: "GET",
  });
}

export function createAdminSunsetSpot(input: AdminSunsetSpotInput) {
  return request<AdminSunsetSpot>({
    url: "/admin/sunset-spots",
    method: "POST",
    data: input,
  });
}

export function updateAdminSunsetSpot(
  id: string,
  input: AdminSunsetSpotInput,
) {
  return request<AdminSunsetSpot>({
    url: `/admin/sunset-spots/${id}`,
    method: "PATCH",
    data: input,
  });
}

export function deleteAdminSunsetSpot(id: string) {
  return request<{ id: string }>({
    url: `/admin/sunset-spots/${id}`,
    method: "DELETE",
  });
}