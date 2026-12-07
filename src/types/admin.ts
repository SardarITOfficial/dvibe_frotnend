import type { ApiEvent } from "./event";
import type { ApiSunsetSpot } from "./sunset";

export type AdminEvent = ApiEvent;
export type AdminEventInput = Omit<ApiEvent, "id">;

export type AdminSunsetSpotStatus = "DRAFT" | "PUBLISHED";

export type AdminSunsetSpot = ApiSunsetSpot & {
  status: AdminSunsetSpotStatus;
  sortOrder: number;
};
export type AdminSunsetSpotInput = Omit<AdminSunsetSpot, "id">;

export type AdminTodayEvent = Pick<
  ApiEvent,
  "id" | "title" | "location" | "startTime" | "endTime" | "category" | "status"
>;

export type AdminStats = {
  users: { total: number; partners: number };
  restaurants: { total: number; active: number };
  drivers: { total: number; available: number };
  publishedSunsetSpots: number;
  publishedEvents: number;
  todayEvents: AdminTodayEvent[];
};


export type AdminUserRole = "user" | "solver" | "RESTAURANT_OWNER" | "ADMIN";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  orders: number;
  reservations: number;
  taxiRequests: number;
};

export type AdminUserList = { users: AdminUser[]; total: number };