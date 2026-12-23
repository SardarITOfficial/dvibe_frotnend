import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import ConfirmedEventList from "@/components/sections/ConfirmedEventList";
import { makeApiEvent } from "@/test/utils/apiEvents";
import { mapApiEvent } from "@/utils/vibe";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

describe("ConfirmedEventList", () => {
  it("shows the fallback image, end time and full location", () => {
    const event = mapApiEvent(
      makeApiEvent({
        category: "EVENTS",
        image: null,
        startTime: "22:00",
        endTime: "02:00",
        venueName: "Dona",
        location: "Laginha",
      }),
    );

    const { container } = render(
      <NextIntlClientProvider locale="en">
        <ConfirmedEventList events={[event]} emptyLabel="" labelledBy="title" />
      </NextIntlClientProvider>,
    );

    expect(container.querySelector("img")?.getAttribute("src")).toContain(
      "events.png",
    );
    expect(screen.getByText("22:00 – 02:00")).toBeTruthy();
    expect(screen.getByText("Dona, Laginha")).toBeTruthy();
  });
});