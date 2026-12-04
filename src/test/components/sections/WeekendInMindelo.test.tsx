import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import WeekendInMindelo from "@/components/sections/WeekendInMindelo";
import { VIBE_EVENTS } from "@/mocks/vibeEvents";
import { VIBES_CONFIG } from "@/mocks/vibes";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";

const t = messages.Weekend;

describe("WeekendInMindelo", () => {
  it("should render the heading and the link to all events", () => {
    renderWithIntl(<WeekendInMindelo events={[]} />);

    expect(
      screen.getByRole("heading", { level: 2, name: t.title }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.cta })).toHaveAttribute(
      "href",
      VIBES_CONFIG.href,
    );
  });

  it("should list each event with its link and venue", () => {
    const events = VIBE_EVENTS.slice(0, 2);

    renderWithIntl(<WeekendInMindelo events={events} />);

    events.forEach(({ id, title, venue, location }) => {
      expect(
        screen.getByRole("link", { name: (name) => name.includes(title) }),
      ).toHaveAttribute("href", `/vibe/${id}`);
      expect(screen.getByText(venue?.name ?? location)).toBeInTheDocument();
    });
  });

  it("should show the empty message when there are no events", () => {
    renderWithIntl(<WeekendInMindelo events={[]} />);

    expect(screen.getByText(t.empty)).toBeInTheDocument();
  });
});