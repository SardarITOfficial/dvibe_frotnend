import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import SunsetSpotsSection from "@/components/sections/SunsetSpotsSection";
import { SUNSET_SPOTS } from "@/mocks/sunsetSpots";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";

const t = messages.SunsetSpots;

describe("SunsetSpotsSection", () => {
  it("should render the section heading", () => {
    renderWithIntl(<SunsetSpotsSection spots={SUNSET_SPOTS} />);

    expect(
      screen.getByRole("heading", { level: 2, name: t.listTitle }),
    ).toBeInTheDocument();
  });

  it("should render a card for every sunset spot", () => {
    renderWithIntl(<SunsetSpotsSection spots={SUNSET_SPOTS} />);

    SUNSET_SPOTS.forEach(({ name }) => {
      expect(
        screen.getByRole("heading", { level: 3, name }),
      ).toBeInTheDocument();
    });
  });

  it("should open each spot in Google Maps in a new tab", () => {
    renderWithIntl(<SunsetSpotsSection spots={SUNSET_SPOTS} />);

    const links = screen.getAllByRole("link", {
      name: new RegExp(`^${t.card.takeMeThere}`),
    });

    expect(links).toHaveLength(SUNSET_SPOTS.length);
    SUNSET_SPOTS.forEach(({ mapUrl }, index) => {
      expect(links[index]).toHaveAttribute("href", mapUrl);
      expect(links[index]).toHaveAttribute("target", "_blank");
      expect(links[index]).toHaveAttribute(
        "rel",
        expect.stringContaining("noopener"),
      );
    });
  });

  it("should render the provided description when a spot has one", () => {
    renderWithIntl(
      <SunsetSpotsSection
        spots={[{ ...SUNSET_SPOTS[0], description: "A custom description" }]}
      />,
    );

    expect(screen.getByText("A custom description")).toBeInTheDocument();
  });

  it("should render a spot that has no description and no translation", () => {
    renderWithIntl(
      <SunsetSpotsSection
        spots={[{ ...SUNSET_SPOTS[0], id: "new-spot", name: "New Spot" }]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "New Spot" }),
    ).toBeInTheDocument();
  });
});