import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import OrderReviewForm from "@/components/sections/OrderReviewForm";
import { createOrderReview, getOrderReview } from "@/lib/api/orders";
import { renderWithIntl } from "@/test/utils/renderWithIntl";

vi.mock("@/lib/api/orders", () => ({
  getOrderReview: vi.fn(),
  createOrderReview: vi.fn(),
}));

describe("OrderReviewForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("asks for a rating before submitting", async () => {
    vi.mocked(getOrderReview).mockResolvedValue({ canReview: true, review: null });
    renderWithIntl(<OrderReviewForm orderId="o1" />);

    fireEvent.click(await screen.findByRole("button", { name: "Submit review" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Choose a rating from 1 to 5 stars.",
    );
    expect(createOrderReview).not.toHaveBeenCalled();
  });

  it("submits the rating and comment", async () => {
    vi.mocked(getOrderReview).mockResolvedValue({ canReview: true, review: null });
    vi.mocked(createOrderReview).mockResolvedValue({
      id: "v1",
      rating: 5,
      comment: null,
      status: "PENDING",
    });
    renderWithIntl(<OrderReviewForm orderId="o1" />);

    fireEvent.click(await screen.findByRole("radio", { name: "5 stars" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit review" }));

    await waitFor(() =>
      expect(createOrderReview).toHaveBeenCalledWith("o1", {
        rating: 5,
        comment: "",
      }),
    );
  });

  it("shows the existing review instead of the form", async () => {
    vi.mocked(getOrderReview).mockResolvedValue({
      canReview: true,
      review: { id: "v1", rating: 4, comment: null, status: "PENDING" },
    });
    renderWithIntl(<OrderReviewForm orderId="o1" />);

    expect(await screen.findByText("Thank you for your review!")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Submit review" })).toBeNull();
  });

  it("renders nothing when the order cannot be reviewed yet", async () => {
    vi.mocked(getOrderReview).mockResolvedValue({ canReview: false, review: null });
    const { container } = renderWithIntl(<OrderReviewForm orderId="o1" />);

    await waitFor(() => expect(getOrderReview).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
});