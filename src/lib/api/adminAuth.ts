import type { PartnerSession } from "@/types";

import { ApiError, request } from "./partnerClient";
import { partnerLogin, partnerLogout } from "./partnerAuth";

export const adminLogin = partnerLogin;
export const adminLogout = partnerLogout;

export async function getAdminSession(): Promise<PartnerSession> {
  try {
    await request<unknown>({
      url: "/admin/events",
      method: "GET",
      params: { limit: 1 },
    });
    return "authenticated";
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return "forbidden";
    return "unauthenticated";
  }
}