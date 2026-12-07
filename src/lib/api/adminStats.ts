import type { AdminStats } from "@/types";

import { request } from "./partnerClient";

export function getAdminStats() {
  return request<AdminStats>({ url: "/admin/stats", method: "GET" });
}