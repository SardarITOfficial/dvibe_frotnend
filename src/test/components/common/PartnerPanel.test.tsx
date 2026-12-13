import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import PartnerPanel from "@/components/common/PartnerPanel";

describe("PartnerPanel", () => {
  it("should render the title, action and children", () => {
    render(
      <PartnerPanel title="Orders (3)" action={<button type="button">All</button>}>
        <p>Content</p>
      </PartnerPanel>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Orders (3)" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("should not render a heading when no title is given", () => {
    render(
      <PartnerPanel>
        <p>Content</p>
      </PartnerPanel>,
    );

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});