import { FiCalendar, FiGrid, FiSun } from "react-icons/fi";

import type { AdminSunsetSpotStatus, PartnerNavItem } from "@/types";
import type { ApiEventCategory, ApiEventStatus } from "@/types/event";

export const ADMIN_DASHBOARD_ITEM: PartnerNavItem = {
  key: "dashboard",
  href: "/admin/dashboard",
  icon: FiGrid,
};

export const ADMIN_NAV_ITEMS: PartnerNavItem[] = [
  { key: "events", href: "/admin/events", icon: FiCalendar },
  { key: "sunsetSpots", href: "/admin/sunset-spots", icon: FiSun },
];

export const EVENT_CATEGORY_IDS: readonly ApiEventCategory[] = [
  "LIVE_MUSIC",
  "EVENTS",
  "NIGHTLIFE",
];

export const EVENT_STATUS_IDS: readonly ApiEventStatus[] = [
  "PUBLISHED",
  "DRAFT",
  "CANCELLED",
];

export const SUNSET_STATUS_IDS: readonly AdminSunsetSpotStatus[] = [
  "PUBLISHED",
  "DRAFT",
];

export const ADMIN_STATUS_CLASSES: Record<ApiEventStatus, string> = {
  PUBLISHED: "text-accent",
  DRAFT: "text-muted",
  CANCELLED: "text-danger",
};

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";