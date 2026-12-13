import {
  FiCalendar,
  FiClipboard,
  FiGrid,
  FiImage,
  FiList,
  FiMusic,
  FiShoppingBag,
  FiHome,
} from "react-icons/fi";

import type { PartnerModule, PartnerNavItem } from "@/types";

export const PARTNER_DASHBOARD_ITEM: PartnerNavItem = {
  key: "dashboard",
  href: "/partner/dashboard",
  icon: FiGrid,
};

const restaurantModule: PartnerModule = {
  id: "restaurant",
  navItems: [
    { key: "profile", href: "/partner/restaurant/profile", icon: FiHome },
    { key: "photos", href: "/partner/restaurant/photos", icon: FiImage },
    { key: "menu", href: "/partner/restaurant/menu", icon: FiClipboard },
    { key: "categories", href: "/partner/restaurant/categories", icon: FiList },
    { key: "orders", href: "/partner/restaurant/orders", icon: FiShoppingBag },
    {
      key: "reservations",
      href: "/partner/restaurant/reservations",
      icon: FiCalendar,
    },
    { key: "events", href: "/partner/restaurant/events", icon: FiMusic },
  ],
};

export const PARTNER_MODULES: PartnerModule[] = [restaurantModule];