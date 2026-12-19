import {
  FiCalendar,
  FiClipboard,
  FiFileText,
  FiGrid,
  FiHome,
  FiImage,
  FiList,
  FiMusic,
  FiSettings,
  FiShoppingBag,
  FiStar,
} from "react-icons/fi";

import type {
  PartnerModule,
  PartnerNavItem,
  PartnerSidebarItem,
} from "@/types";

export const PARTNER_DASHBOARD_ITEM: PartnerNavItem = {
  key: "dashboard",
  href: "/partner/dashboard",
  icon: FiGrid,
};

const profileItem: PartnerNavItem = {
  key: "profile",
  href: "/partner/restaurant/profile",
  icon: FiHome,
};
const photosItem: PartnerNavItem = {
  key: "photos",
  href: "/partner/restaurant/photos",
  icon: FiImage,
};
const menuItem: PartnerNavItem = {
  key: "menu",
  href: "/partner/restaurant/menu",
  icon: FiClipboard,
};
const categoriesItem: PartnerNavItem = {
  key: "categories",
  href: "/partner/restaurant/categories",
  icon: FiList,
};
const ordersItem: PartnerNavItem = {
  key: "orders",
  href: "/partner/restaurant/orders",
  icon: FiShoppingBag,
};
const reservationsItem: PartnerNavItem = {
  key: "reservations",
  href: "/partner/restaurant/reservations",
  icon: FiCalendar,
};
const eventsItem: PartnerNavItem = {
  key: "events",
  href: "/partner/restaurant/events",
  icon: FiMusic,
};

const restaurantModule: PartnerModule = {
  id: "restaurant",
  navItems: [
    profileItem,
    photosItem,
    menuItem,
    categoriesItem,
    ordersItem,
    reservationsItem,
    eventsItem,
  ],
};

export const PARTNER_MODULES: PartnerModule[] = [restaurantModule];

export const PARTNER_SIDEBAR_ITEMS: PartnerSidebarItem[] = [
  PARTNER_DASHBOARD_ITEM,
  {
    key: "restaurant",
    href: profileItem.href,
    icon: FiHome,
    children: [profileItem, photosItem],
  },
  {
    key: "menuSection",
    href: menuItem.href,
    icon: FiClipboard,
    children: [menuItem, categoriesItem],
  },
  ordersItem,
  {
    key: "invoicing",
    href: "/partner/restaurant/invoicing",
    icon: FiFileText,
  },
  reservationsItem,
  {
    key: "notes",
    href: "/partner/restaurant/reviews",
    icon: FiStar,
  },
  eventsItem,
  {
    key: "settings",
    href: "/partner/restaurant/settings",
    icon: FiSettings,
    isComingSoon: true,
  },
];