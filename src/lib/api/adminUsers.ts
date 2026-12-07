import type { AdminUserList, AdminUserRole } from "@/types";

import { request } from "./partnerClient";

export type AdminUsersQuery = {
  search?: string | undefined;
  role?: AdminUserRole | undefined;
  limit: number;
  offset: number;
};

export function getAdminUsers(params: AdminUsersQuery) {
  return request<AdminUserList>({
    url: "/admin/users",
    method: "GET",
    params,
  });
}