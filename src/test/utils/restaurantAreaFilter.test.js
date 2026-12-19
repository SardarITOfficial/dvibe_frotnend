"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const restaurant_1 = require("@/utils/restaurant");
const item = (overrides) => ({
    id: "a",
    name: "A",
    city: "mindelo",
    location: "",
    area: "",
    cuisines: [],
    hours: "",
    href: "/restaurants/a",
    image: "/image.jpg",
    rating: 0,
    reviewCount: 0,
    services: [],
    isFeatured: false,
    isPopular: false,
    ...overrides,
});
const inArea = (restaurant, area) => (0, restaurant_1.filterRestaurants)([restaurant], [], { q: "", area, cuisine: "" }).length === 1;
(0, vitest_1.describe)("area filter", () => {
    (0, vitest_1.it)("matches an area named in the address", () => {
        const restaurant = item({ location: "Praia da Laginha, Mindelo" });
        (0, vitest_1.expect)(inArea(restaurant, "laginha")).toBe(true);
        (0, vitest_1.expect)(inArea(restaurant, "mindelo")).toBe(true);
        (0, vitest_1.expect)(inArea(restaurant, "calhau")).toBe(false);
    });
    (0, vitest_1.it)("ignores accents and hyphens", () => {
        (0, vitest_1.expect)(inArea(item({ location: "Baía das Gatas" }), "baia-das-gatas")).toBe(true);
    });
    (0, vitest_1.it)("still matches the area field of a restaurant", () => {
        (0, vitest_1.expect)(inArea(item({ area: "calhau", location: "Somewhere" }), "calhau")).toBe(true);
    });
});
