import type { AdminEvent, AdminEventInput } from "@/types";

import { request } from "./partnerClient";

const ADMIN_EVENTS_LIMIT = 100;

export function getAdminEvents() {
  return request<AdminEvent[]>({
    url: "/admin/events",
    method: "GET",
    params: { limit: ADMIN_EVENTS_LIMIT },
  });
}

export function createAdminEvent(input: AdminEventInput) {
  return request<AdminEvent>({
    url: "/admin/events",
    method: "POST",
    data: input,
  });
}

export function updateAdminEvent(id: string, input: AdminEventInput) {
  return request<AdminEvent>({
    url: `/admin/events/${id}`,
    method: "PATCH",
    data: input,
  });
}

export function deleteAdminEvent(id: string) {
  return request<{ id: string }>({
    url: `/admin/events/${id}`,
    method: "DELETE",
  });
}