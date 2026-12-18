import { describe, it, expect } from "vitest";
import { screen, within } from "@testing-library/react";

import RestaurantsSection from "@/components/sections/RestaurantsSection";
import { RESTAURANTS_CONFIG } from "@/mocks/restaurants";
import type { RestaurantItem } from "@/mocks/restaurants";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";

const t = messages.Restaurants;
const { restaurants } = RESTAURANTS_CONFIG;

const backendRestaurant: RestaurantItem = {
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  name: "Casa Nova",
  city: "mindelo",
  location: "Rua de Lisboa, Mindelo",
  area: "",
  cuisines: ["pizza", "cape-verdean"],
  hours: "",
  href: "/restaurants/7c9e6679-7425-40de-944b-e07fc1f90ae7",
  image: "/image/restaurants/restaurants1.webp",
  rating: 0,
  reviewCount: 0,
  services: ["takeaway"],
  isFeatured: false,
  isPopular: false,
  description: "",
};

describe("RestaurantsSection", () => {
  it("should render the eyebrow and heading", () => {
    renderWithIntl(<RestaurantsSection restaurants={restaurants} />);

    expect(screen.getByText(t.eyebrow)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: t.title }),
    ).toBeInTheDocument();
  });

  it("should render the call to action link", () => {
    renderWithIntl(<RestaurantsSection restaurants={restaurants} />);

    expect(screen.getByRole("link", { name: t.cta })).toHaveAttribute(
      "href",
      RESTAURANTS_CONFIG.href,
    );
  });

  it("should render every restaurant card", () => {
    renderWithIntl(<RestaurantsSection restaurants={restaurants} />);

    restaurants.forEach(({ id, name, location, hours, href }) => {
      const card = within(
        screen
          .getByRole("heading", { level: 3, name })
          .closest("article") as HTMLElement,
      );

      expect(
        card.getByText(t.items[id as keyof typeof t.items]),
      ).toBeInTheDocument();
      expect(card.getByText(location)).toBeInTheDocument();
      expect(
        card.getByText(`${t.days} ${hours}`, { exact: false }),
      ).toBeInTheDocument();
      expect(
        card.getByRole("link", {
          name: t.viewMenuLabel.replace("{name}", name),
        }),
      ).toHaveAttribute("href", href);
    });
  });

  it("should render nothing when there are no restaurants", () => {
    const { container } = renderWithIntl(<RestaurantsSection restaurants={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should show the categories of a backend restaurant and hide missing hours", () => {
    renderWithIntl(<RestaurantsSection restaurants={[backendRestaurant]} />);

    const card = within(
      screen
        .getByRole("heading", { level: 3, name: backendRestaurant.name })
        .closest("article") as HTMLElement,
    );

    expect(card.getByText("pizza · cape-verdean")).toBeInTheDocument();
    expect(card.queryByText(t.openingHours)).not.toBeInTheDocument();
    expect(
      card.getByRole("link", {
        name: t.viewMenuLabel.replace("{name}", backendRestaurant.name),
      }),
    ).toHaveAttribute("href", backendRestaurant.href);
  });
});