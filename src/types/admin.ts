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
