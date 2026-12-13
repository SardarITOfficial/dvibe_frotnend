import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import PartnerOrdersBadge from "@/components/layout/PartnerOrdersBadge";
import { listPartnerOrders } from "@/lib/api/partnerOrders";

vi.mock("@/lib/api/partnerOrders", () => ({
  listPartnerOrders: vi.fn(),
}));

function ordersWithTotal(total: number) {
  return {
    orders: [],
    pagination: { page: 1, limit: 1, total, totalPages: total },
  };
}

describe("PartnerOrdersBadge", () => {
  it("should request only pending orders", async () => {
    vi.mocked(listPartnerOrders).mockResolvedValue(ordersWithTotal(3));

    render(<PartnerOrdersBadge />);

    await screen.findByText("3");

    expect(listPartnerOrders).toHaveBeenCalledWith({
      status: "PENDING",
      page: 1,
      limit: 1,
    });
  });

  it("should cap large counts at 99+", async () => {
    vi.mocked(listPartnerOrders).mockResolvedValue(ordersWithTotal(120));

    render(<PartnerOrdersBadge />);

    expect(await screen.findByText("99+")).toBeInTheDocument();
  });

  it("should render nothing when there are no pending orders", async () => {
    vi.mocked(listPartnerOrders).mockResolvedValue(ordersWithTotal(0));

    const { container } = render(<PartnerOrdersBadge />);

    await vi.waitFor(() => expect(listPartnerOrders).toHaveBeenCalled());

    expect(container).toBeEmptyDOMElement();
  });
});