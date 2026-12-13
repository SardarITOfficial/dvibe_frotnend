import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FiGrid } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";

describe("PartnerPageHeader", () => {
  it("should render the title and description", () => {
    render(
      <PartnerPageHeader
        icon={FiGrid}
        title="Orders"
        description="Manage orders."
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Orders" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Manage orders.")).toBeInTheDocument();
  });

  it("should render the action when provided", () => {
    render(
      <PartnerPageHeader
        icon={FiGrid}
        title="Orders"
        description="Manage orders."
        action={<button type="button">Refresh</button>}
      />,
    );

    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
  });
});