import type { PartnerIdentity, PartnerSession } from "@/types";

import { ApiError, request } from "./partnerClient";

type LoginInput = { email: string; password: string };

export const PROFILE_UPDATED_EVENT = "partner-profile-updated";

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

export async function getPartnerIdentity(): Promise<PartnerIdentity> {
  const [user, restaurant] = await Promise.all([
    request<{ name: string; email: string; role: string }>({
      url: "/auth/me",
      method: "GET",
    }),
    request<{ name: string }>({
      url: "/partner/restaurant",
      method: "GET",
    }).catch(() => null),
  ]);

  return {
    name: user.name,
    email: user.email,
    role: user.role,
    restaurantName: restaurant?.name ?? null,
  };
}

export function updateProfile(name: string) {
  return request<unknown>({ url: "/auth/me", method: "PUT", data: { name } });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return request<unknown>({
    url: "/auth/me/password",
    method: "PATCH",
    data: { currentPassword, newPassword },
  });
}