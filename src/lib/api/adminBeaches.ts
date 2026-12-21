import type { AdminBeach, AdminBeachInput } from "@/types/beach";

import { request } from "./partnerClient";

export function getAdminBeaches() {
  return request<AdminBeach[]>({ url: "/admin/beaches", method: "GET" });
}

export function createAdminBeach(input: AdminBeachInput) {
  return request<AdminBeach>({
    url: "/admin/beaches",
    method: "POST",
    data: input,
  });
}

export function updateAdminBeach(id: string, input: AdminBeachInput) {
  return request<AdminBeach>({
    url: `/admin/beaches/${id}`,
    method: "PATCH",
    data: input,
  });
}

export function deleteAdminBeach(id: string) {
  return request<{ id: string }>({
    url: `/admin/beaches/${id}`,
    method: "DELETE",
  });
}