import type { PartnerSession } from "@/types";

import { ApiError, request } from "./partnerClient";

type LoginInput = { email: string; password: string };

export function partnerLogin(input: LoginInput) {
  return request<{ role: string }>({
    url: "/auth/login",
    method: "POST",
    data: input,
  });
}

export function partnerLogout() {
  return request<unknown>({ url: "/auth/logout", method: "POST" });
}

export async function getPartnerSession(): Promise<PartnerSession> {
  try {
    await request<unknown>({ url: "/partner/restaurant", method: "GET" });
    return "authenticated";
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 404) return "authenticated";
      if (error.status === 403) return "forbidden";
    }
    return "unauthenticated";
  }
}