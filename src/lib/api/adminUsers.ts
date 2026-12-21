import type {
  AdminAssignableRole,
  AdminUserDetail,
  AdminUserList,
  AdminUserRole,
} from "@/types";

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

export function getAdminUser(id: string) {
  return request<AdminUserDetail>({ url: `/admin/users/${id}`, method: "GET" });
}

export function updateAdminUserRole(id: string, role: AdminAssignableRole) {
  return request<AdminUserDetail>({
    url: `/admin/users/${id}/role`,
    method: "PATCH",
    data: { role },
  });
}

export function updateAdminUserBlock(id: string, isBlocked: boolean) {
  return request<AdminUserDetail>({
    url: `/admin/users/${id}/block`,
    method: "PATCH",
    data: { isBlocked },
  });
}