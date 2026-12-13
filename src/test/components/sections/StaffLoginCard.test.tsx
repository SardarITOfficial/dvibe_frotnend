import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import StaffLoginCard from "@/components/sections/StaffLoginCard";

describe("StaffLoginCard", () => {
  it("renders badge, a single heading, panel text and children", () => {
    render(
      <StaffLoginCard
        badge="Admin console"
        badgeIcon={<span />}
        title="Sign in"
        description="Welcome back"
        panelTitle="Panel title"
        panelDescription="Panel description"
      >
        <button type="button">Submit</button>
      </StaffLoginCard>,
    );

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("Admin console")).toBeInTheDocument();
    expect(screen.getByText("Panel title")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument();
  });
});