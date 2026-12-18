import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";

import PartnerBanner from "@/components/layout/PartnerBanner";
import { getPartnerRestaurant } from "@/lib/api/partnerRestaurant";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";
import type { PartnerRestaurant } from "@/types";

vi.mock("@/lib/api/partnerRestaurant", () => ({
  getPartnerRestaurant: vi.fn(),
}));

const t = messages.Partner;

const restaurant: PartnerRestaurant = {
  id: "restaurant-1",
  name: "Caravela Restaurante",
  slug: "caravela-restaurante",
  description: null,
  address: "Mindelo, São Vicente",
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

describe("PartnerBanner", () => {
  beforeEach(() => {
    vi.mocked(getPartnerRestaurant).mockResolvedValue(restaurant);
  });

  it("should show the restaurant name, status and address", async () => {
    renderWithIntl(<PartnerBanner />);

    expect(await screen.findByText(restaurant.name)).toBeInTheDocument();
    expect(
      screen.getByText(t.dashboard.restaurantStatus.OPEN),
    ).toBeInTheDocument();
    expect(screen.getByText(restaurant.address)).toBeInTheDocument();
  });

  it("should link to the public restaurant page", async () => {
    renderWithIntl(<PartnerBanner />);

    expect(
      await screen.findByRole("link", { name: t.shell.viewOnDvibe }),
    ).toHaveAttribute("href", `/restaurants/${restaurant.id}`);
  });

  it("should not render restaurant details when there is no profile", async () => {
    vi.mocked(getPartnerRestaurant).mockResolvedValue(null);

    renderWithIntl(<PartnerBanner />);

    await vi.waitFor(() => expect(getPartnerRestaurant).toHaveBeenCalled());

    expect(
      screen.queryByRole("link", { name: t.shell.viewOnDvibe }),
    ).not.toBeInTheDocument();
  });
});
