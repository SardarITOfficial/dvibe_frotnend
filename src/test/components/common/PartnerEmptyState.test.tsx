import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Link from "next/link";
import PartnerEmptyState from "@/components/common/PartnerEmptyState";

describe("PartnerEmptyState", () => {
  it("should render the message and action", () => {
    render(
      <PartnerEmptyState
        message="Create a category before adding dishes."
        action={<Link href="/categories">Go to categories</Link>}
      />,
    );

    expect(
      screen.getByText("Create a category before adding dishes."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to categories" }),
    ).toBeInTheDocument();
  });

  it("should render only the message when no action is given", () => {
    render(<PartnerEmptyState message="Nothing here." />);

    expect(screen.getByText("Nothing here.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});