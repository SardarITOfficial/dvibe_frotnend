import { FiCalendar, FiGrid, FiSun, FiUsers, FiUmbrella, FiShoppingBag } from "react-icons/fi";

import type {
  AdminSunsetSpotStatus,
  AdminUserRole,
  PartnerNavItem,
} from "@/types";
import type { ApiEventCategory, ApiEventStatus } from "@/types/event";
import { LuShip } from "react-icons/lu";
export const ADMIN_DASHBOARD_ITEM: PartnerNavItem = {
  key: "dashboard",
  href: "/admin/dashboard",
  icon: FiGrid,
};

export const ADMIN_NAV_ITEMS: PartnerNavItem[] = [
  { key: "events", href: "/admin/events", icon: FiCalendar },
  { key: "sunsetSpots", href: "/admin/sunset-spots", icon: FiSun },
  { key: "users", href: "/admin/users", icon: FiUsers },
  { key: "beaches", href: "/admin/beaches", icon: FiUmbrella },
  { key: "ferry", href: "/admin/ferry-schedules", icon: LuShip },
  { key: "restaurants", href: "/admin/restaurants", icon: FiShoppingBag },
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

export const USER_ROLE_IDS: readonly AdminUserRole[] = [
  "user",
  "solver",
  "RESTAURANT_OWNER",
  "ADMIN",
];

export const ADMIN_ROLE_CLASSES: Record<AdminUserRole, string> = {
  user: "bg-card text-muted",
  solver: "bg-card text-muted",
  RESTAURANT_OWNER: "bg-success/10 text-success",
  ADMIN: "bg-accent-soft text-accent",
};

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
