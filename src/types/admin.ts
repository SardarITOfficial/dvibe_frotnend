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