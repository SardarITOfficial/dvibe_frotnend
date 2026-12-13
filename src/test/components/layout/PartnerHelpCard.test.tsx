import { afterEach, describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import PartnerHelpCard from "@/components/layout/PartnerHelpCard";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";

const t = messages.Partner;

describe("PartnerHelpCard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("should link to the support WhatsApp number", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPPORT_WHATSAPP", "+238 900 00 00");

    renderWithIntl(<PartnerHelpCard />);

    expect(
      screen.getByRole("link", { name: t.shell.helpAction }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/2389000000"),
    );
  });

  it("should render nothing when no support number is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPPORT_WHATSAPP", "");

    const { container } = renderWithIntl(<PartnerHelpCard />);

    expect(container).toBeEmptyDOMElement();
  });
});