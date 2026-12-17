import type { StatusTone } from "@/components/ui/StatusBadge";
import type {
  PartnerBookingStatus,
  PartnerEvent,
  PartnerMenuCategory,
  PartnerOrder,
  PartnerOrderStatus,
  PartnerRestaurant,
} from "@/types";

const PROFILE_HREF = "/partner/restaurant/profile";
const PHOTOS_HREF = "/partner/restaurant/photos";
const MENU_HREF = "/partner/restaurant/menu";
const CATEGORIES_HREF = "/partner/restaurant/categories";

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;
const TOP_ITEMS_LIMIT = 3;
const UNCOUNTED_ORDER_STATUSES: PartnerOrderStatus[] = [
  "REJECTED",
  "CANCELLED",
];

export type PartnerMenuStats = {
  totalItems: number;
  availableItems: number;
  unavailableItems: number;
  totalCategories: number;
  itemsPerCategory: { id: string; name: string; count: number }[];
};

export function getPartnerMenuStats(
  categories: PartnerMenuCategory[],
): PartnerMenuStats {
  const items = categories.flatMap((category) => category.items);
  const availableItems = items.filter((item) => item.isAvailable).length;

  return {
    totalItems: items.length,
    availableItems,
    unavailableItems: items.length - availableItems,
    totalCategories: categories.length,
    itemsPerCategory: categories.map(({ id, name, items: categoryItems }) => ({
      id,
      name,
      count: categoryItems.length,
    })),
  };
}

export type PartnerChecklistKey =
  | "description"
  | "whatsapp"
  | "cover"
  | "hours"
  | "photos"
  | "menu";

export type PartnerChecklistItem = {
  key: PartnerChecklistKey;
  isDone: boolean;
  href: string;
};

export type PartnerProfileCompletion = {
  percent: number;
  items: PartnerChecklistItem[];
};

function hasText(value: string | null) {
  return Boolean(value?.trim());
}

export function getProfileCompletion(
  restaurant: PartnerRestaurant,
  photoCount: number,
  menuItemCount: number,
): PartnerProfileCompletion {
  const hasOpeningHours = Object.values(restaurant.openingHours ?? {}).some(
    (hours) => hours.trim() !== "",
  );

  const items: PartnerChecklistItem[] = [
    {
      key: "description",
      isDone: hasText(restaurant.description),
      href: PROFILE_HREF,
    },
    {
      key: "whatsapp",
      isDone: hasText(restaurant.whatsappNumber),
      href: PROFILE_HREF,
    },
    { key: "cover", isDone: hasText(restaurant.coverImage), href: PROFILE_HREF },
    { key: "hours", isDone: hasOpeningHours, href: PROFILE_HREF },
    { key: "photos", isDone: photoCount > 0, href: PHOTOS_HREF },
    { key: "menu", isDone: menuItemCount > 0, href: MENU_HREF },
  ];
  const doneCount = items.filter((item) => item.isDone).length;

  return {
    percent: Math.round((doneCount / items.length) * 100),
    items,
  };
}

export type PartnerRecommendationKey =
  | "itemsWithoutPhoto"
  | "unavailableItems"
  | "emptyCategories";

export type PartnerRecommendation = {
  key: PartnerRecommendationKey;
  count: number;
  href: string;
};

export function getPartnerRecommendations(
  categories: PartnerMenuCategory[],
): PartnerRecommendation[] {
  const items = categories.flatMap((category) => category.items);
  const recommendations: PartnerRecommendation[] = [
    {
      key: "itemsWithoutPhoto",
      count: items.filter((item) => !item.image).length,
      href: MENU_HREF,
    },
    {
      key: "unavailableItems",
      count: items.filter((item) => !item.isAvailable).length,
      href: MENU_HREF,
    },
    {
      key: "emptyCategories",
      count: categories.filter(
        (category) => category.isActive && category.items.length === 0,
      ).length,
      href: CATEGORIES_HREF,
    },
  ];

  return recommendations.filter(({ count }) => count > 0);
}

export type PartnerWeeklyInsights = {
  revenue: number;
  orderCount: number;
  averageOrder: number;
  previousRevenue: number;
  topItems: { name: string; quantity: number }[];
};

export function toAmount(value: string): number {
  const amount = Number(value);

  return Number.isFinite(amount) ? amount : 0;
}

export function getWeeklyInsights(
  orders: PartnerOrder[],
  now = new Date(),
): PartnerWeeklyInsights {
  const nowTime = now.getTime();
  const weekStart = nowTime - WEEK_IN_MS;
  const previousWeekStart = weekStart - WEEK_IN_MS;
  const currentOrders: PartnerOrder[] = [];
  let revenue = 0;
  let previousRevenue = 0;

  for (const order of orders) {
    if (UNCOUNTED_ORDER_STATUSES.includes(order.status)) continue;

    const createdAt = new Date(order.createdAt).getTime();

    if (createdAt > weekStart && createdAt <= nowTime) {
      currentOrders.push(order);
      revenue += toAmount(order.total);
    } else if (createdAt > previousWeekStart && createdAt <= weekStart) {
      previousRevenue += toAmount(order.total);
    }
  }

  const quantities = new Map<string, number>();

  for (const order of currentOrders) {
    for (const item of order.items) {
      quantities.set(
        item.itemName,
        (quantities.get(item.itemName) ?? 0) + item.quantity,
      );
    }
  }

  const topItems = [...quantities]
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, TOP_ITEMS_LIMIT);

  return {
    revenue,
    orderCount: currentOrders.length,
    averageOrder: currentOrders.length ? revenue / currentOrders.length : 0,
    previousRevenue,
    topItems,
  };
}

export function getRevenueChangePercent(
  revenue: number,
  previousRevenue: number,
): number | null {
  if (previousRevenue <= 0) return null;

  return Math.round(((revenue - previousRevenue) / previousRevenue) * 100);
}

export function getRecentOrders(
  orders: PartnerOrder[],
  limit: number,
): PartnerOrder[] {
  return [...orders]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit);
}

export function toDateKey(value: string): string {
  return value.slice(0, 10);
}

export function getUpcomingEvents(
  events: PartnerEvent[],
  todayKey: string,
  limit: number,
): PartnerEvent[] {
  return events
    .filter(
      (event) =>
        event.status === "PUBLISHED" && toDateKey(event.eventDate) >= todayKey,
    )
    .sort((a, b) =>
      `${toDateKey(a.eventDate)}${a.startTime}`.localeCompare(
        `${toDateKey(b.eventDate)}${b.startTime}`,
      ),
    )
    .slice(0, limit);
}

const BOOKING_STATUS_TONES: Record<PartnerBookingStatus, StatusTone> = {
  PENDING: "warning",
  ACCEPTED: "info",
  CONFIRMED: "info",
  PREPARING: "info",
  READY: "success",
  COMPLETED: "success",
  REJECTED: "danger",
  CANCELLED: "danger",
};

export function getBookingStatusTone(status: PartnerBookingStatus): StatusTone {
  return BOOKING_STATUS_TONES[status];
}