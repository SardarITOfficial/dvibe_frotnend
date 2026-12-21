import { describe, expect, it } from "vitest";

import type {
  PartnerEvent,
  PartnerMenuCategory,
  PartnerOrder,
  PartnerRestaurant,
} from "@/types";
import {
  getBookingStatusTone,
  getPartnerMenuStats,
  getPartnerRecommendations,
  getProfileCompletion,
  getRecentOrders,
  getRevenueChangePercent,
  getUpcomingEvents,
  getWeeklyInsights,
} from "@/utils/partnerDashboard";

function buildCategory(id: string, availability: boolean[]) {
  return {
    id,
    name: `Category ${id}`,
    isActive: true,
    items: availability.map((isAvailable, index) => ({
      id: `${id}-${index}`,
      name: `Item ${index}`,
      isAvailable,
    })),
  } as unknown as PartnerMenuCategory;
}

function buildMenuCategory(
  id: string,
  items: { image: string | null; isAvailable: boolean }[],
  isActive = true,
) {
  return {
    id,
    name: `Category ${id}`,
    isActive,
    items: items.map((item, index) => ({
      id: `${id}-${index}`,
      name: `Item ${index}`,
      ...item,
    })),
  } as unknown as PartnerMenuCategory;
}

const emptyRestaurant: PartnerRestaurant = {
  id: "restaurant-1",
  name: "Test",
  slug: "test",
  description: null,
  address: "Praça Nova",
  latitude: null,
  longitude: null,
  phone: "+2389000000",
  whatsappNumber: null,
  email: null,
  openingHours: null,
  coverImage: null,
  status: "OPEN",
  logo: null,
  takeawayEnabled: true,
  priceLevel: null,
  categories: [],
};

const NOW = new Date("2026-12-17T12:00:00.000Z");

function daysAgo(days: number) {
  return new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}

function buildOrder(
  overrides: Partial<PartnerOrder> & Pick<PartnerOrder, "createdAt">,
): PartnerOrder {
  return {
    id: overrides.createdAt,
    orderNumber: "CM-1",
    customerName: "Ana",
    customerPhone: "+2389000000",
    notes: null,
    orderType: "TAKEAWAY",
    deliveryAddress: null,
    paymentMethod: "CASH",
    subtotal: "0",
    total: "0",
    status: "PENDING",
    items: [],
    ...overrides,
  };
}

function buildEvent(
  overrides: Partial<PartnerEvent> & Pick<PartnerEvent, "id">,
): PartnerEvent {
  return {
    title: "Event",
    description: null,
    eventDate: "2026-12-20",
    startTime: "20:00",
    endTime: null,
    image: null,
    category: "EVENTS",
    city: "mindelo",
    venueName: null,
    venueAddress: null,
    venueMapUrl: null,
    bookingWhatsapp: null,
    tickets: [],
    highlights: [],
    policy: [],
    capacity: null,
    status: "PUBLISHED",
    ...overrides,
    location: overrides.location ?? "Mindelo",
    endDate: overrides.endDate ?? null,
  };
}

describe("getPartnerMenuStats", () => {
  it("counts items, availability and categories", () => {
    const stats = getPartnerMenuStats([
      buildCategory("a", [true, false, true]),
      buildCategory("b", [false]),
    ]);

    expect(stats.totalItems).toBe(4);
    expect(stats.availableItems).toBe(2);
    expect(stats.unavailableItems).toBe(2);
    expect(stats.totalCategories).toBe(2);
    expect(stats.itemsPerCategory).toEqual([
      { id: "a", name: "Category a", count: 3 },
      { id: "b", name: "Category b", count: 1 },
    ]);
  });

  it("returns zeros for an empty menu", () => {
    const stats = getPartnerMenuStats([]);

    expect(stats.totalItems).toBe(0);
    expect(stats.itemsPerCategory).toEqual([]);
  });
});

describe("getProfileCompletion", () => {
  it("returns 0% for an empty profile", () => {
    const completion = getProfileCompletion(emptyRestaurant, 0, 0);

    expect(completion.percent).toBe(0);
    expect(completion.items.every((item) => !item.isDone)).toBe(true);
  });

  it("returns 100% when everything is filled in", () => {
    const completion = getProfileCompletion(
      {
        ...emptyRestaurant,
        description: "Fresh fish",
        whatsappNumber: "+2389111111",
        coverImage: "https://example.com/cover.jpg",
        openingHours: { monday: "12:00-22:00" },
      },
      3,
      10,
    );

    expect(completion.percent).toBe(100);
  });

  it("ignores blank text and blank opening hours", () => {
    const completion = getProfileCompletion(
      {
        ...emptyRestaurant,
        description: "   ",
        openingHours: { monday: " " },
      },
      1,
      0,
    );

    expect(completion.percent).toBe(17);
    expect(completion.items.find((item) => item.key === "photos")?.isDone).toBe(
      true,
    );
  });
});

describe("getPartnerRecommendations", () => {
  it("reports items without photo, unavailable items and empty categories", () => {
    const recommendations = getPartnerRecommendations([
      buildMenuCategory("a", [
        { image: null, isAvailable: true },
        { image: "photo.jpg", isAvailable: false },
      ]),
      buildMenuCategory("b", []),
      buildMenuCategory("c", [], false),
    ]);

    expect(recommendations).toEqual([
      {
        key: "itemsWithoutPhoto",
        count: 1,
        href: "/partner/restaurant/menu",
      },
      {
        key: "unavailableItems",
        count: 1,
        href: "/partner/restaurant/menu",
      },
      {
        key: "emptyCategories",
        count: 1,
        href: "/partner/restaurant/categories",
      },
    ]);
  });

  it("returns nothing when the menu is healthy", () => {
    expect(
      getPartnerRecommendations([
        buildMenuCategory("a", [{ image: "photo.jpg", isAvailable: true }]),
      ]),
    ).toEqual([]);
  });
});

describe("getWeeklyInsights", () => {
  const orders = [
    buildOrder({
      createdAt: daysAgo(1),
      total: "1000",
      items: [
        {
          id: "i1",
          menuItemId: "m1",
          itemName: "Soup",
          quantity: 2,
          unitPrice: "500",
          totalPrice: "1000",
        },
      ],
    }),
    buildOrder({
      createdAt: daysAgo(3),
      total: "500",
      status: "COMPLETED",
      items: [
        {
          id: "i2",
          menuItemId: "m2",
          itemName: "Pizza",
          quantity: 1,
          unitPrice: "500",
          totalPrice: "500",
        },
        {
          id: "i3",
          menuItemId: "m1",
          itemName: "Soup",
          quantity: 1,
          unitPrice: "0",
          totalPrice: "0",
        },
      ],
    }),
    buildOrder({ createdAt: daysAgo(1), total: "9999", status: "CANCELLED" }),
    buildOrder({ createdAt: daysAgo(10), total: "400" }),
    buildOrder({ createdAt: daysAgo(20), total: "7000" }),
  ];

  it("sums the last 7 days and ignores rejected, cancelled and older orders", () => {
    const insights = getWeeklyInsights(orders, NOW);

    expect(insights.revenue).toBe(1500);
    expect(insights.orderCount).toBe(2);
    expect(insights.averageOrder).toBe(750);
    expect(insights.previousRevenue).toBe(400);
  });

  it("ranks the most ordered items", () => {
    expect(getWeeklyInsights(orders, NOW).topItems).toEqual([
      { name: "Soup", quantity: 3 },
      { name: "Pizza", quantity: 1 },
    ]);
  });

  it("returns zeros without orders", () => {
    expect(getWeeklyInsights([], NOW)).toEqual({
      revenue: 0,
      orderCount: 0,
      averageOrder: 0,
      previousRevenue: 0,
      topItems: [],
    });
  });
});

describe("getRevenueChangePercent", () => {
  it("returns the rounded percentage change", () => {
    expect(getRevenueChangePercent(1500, 1000)).toBe(50);
    expect(getRevenueChangePercent(0, 1000)).toBe(-100);
  });

  it("returns null when there is no previous revenue", () => {
    expect(getRevenueChangePercent(100, 0)).toBeNull();
  });
});

describe("getRecentOrders", () => {
  it("returns the newest orders first and respects the limit", () => {
    const recent = getRecentOrders(
      [
        buildOrder({ createdAt: daysAgo(3) }),
        buildOrder({ createdAt: daysAgo(1) }),
        buildOrder({ createdAt: daysAgo(2) }),
      ],
      2,
    );

    expect(recent.map((order) => order.createdAt)).toEqual([
      daysAgo(1),
      daysAgo(2),
    ]);
  });
});

describe("getUpcomingEvents", () => {
  it("keeps published events from today onwards, ordered by date and time", () => {
    const events = getUpcomingEvents(
      [
        buildEvent({ id: "past", eventDate: "2026-12-16" }),
        buildEvent({ id: "draft", status: "DRAFT" }),
        buildEvent({ id: "late", eventDate: "2026-12-20", startTime: "21:00" }),
        buildEvent({
          id: "iso",
          eventDate: "2026-12-20T00:00:00.000Z",
          startTime: "18:00",
        }),
        buildEvent({
          id: "today",
          eventDate: "2026-12-17",
          startTime: "20:00",
        }),
      ],
      "2026-12-17",
      3,
    );

    expect(events.map((event) => event.id)).toEqual(["today", "iso", "late"]);
  });

  it("respects the limit", () => {
    const events = getUpcomingEvents(
      [buildEvent({ id: "a" }), buildEvent({ id: "b" })],
      "2026-12-17",
      1,
    );

    expect(events).toHaveLength(1);
  });
});

describe("getBookingStatusTone", () => {
  it("maps statuses to badge tones", () => {
    expect(getBookingStatusTone("PENDING")).toBe("warning");
    expect(getBookingStatusTone("CONFIRMED")).toBe("info");
    expect(getBookingStatusTone("COMPLETED")).toBe("success");
    expect(getBookingStatusTone("CANCELLED")).toBe("danger");
  });
});
