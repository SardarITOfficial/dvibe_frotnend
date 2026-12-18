import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createOrder,
  createOrderReview,
  getOrder,
  getOrderReview,
  getOrderSupportNumber,
} from "@/lib/api/orders";
import { ApiError } from "@/lib/api/partnerClient";
import type { CreateOrderInput } from "@/types";
const request = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/partnerClient", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/partnerClient")>();

  return { ...actual, request };
});

describe("orders api", () => {
  beforeEach(() => {
    request.mockReset();
  });

  it("creates an order through the backend", async () => {
    request.mockResolvedValue({ id: "o1" });
    const input: CreateOrderInput = {
      restaurantId: "r1",
      customerName: "Ana",
      customerPhone: "+238 991 00 00",
      notes: "",
      orderType: "TAKEAWAY",
      deliveryAddress: "",
      paymentMethod: "CASH",
      items: [{ menuItemId: "m1", quantity: 2 }],
    };

    await createOrder(input);

    expect(request).toHaveBeenCalledWith({
      url: "/orders",
      method: "POST",
      data: input,
    });
  });

  it("reads an order and its review state", async () => {
    request.mockResolvedValue({});

    await getOrder("o1");
    await getOrderReview("o1");

    expect(request).toHaveBeenNthCalledWith(1, {
      url: "/orders/o1",
      method: "GET",
    });
    expect(request).toHaveBeenNthCalledWith(2, {
      url: "/orders/o1/review",
      method: "GET",
    });
  });

  it("posts a review for an order", async () => {
    request.mockResolvedValue({});

    await createOrderReview("o1", { rating: 5, comment: "Great" });

    expect(request).toHaveBeenCalledWith({
      url: "/orders/o1/review",
      method: "POST",
      data: { rating: 5, comment: "Great" },
    });
  });

  it("returns the restaurant support number", async () => {
    request.mockResolvedValue({ whatsappNumber: "23800001" });

    await expect(getOrderSupportNumber("o1")).resolves.toBe("23800001");
  });

  it("returns null when there is no support number and rethrows other errors", async () => {
    request.mockRejectedValueOnce(new ApiError(404, "missing"));
    await expect(getOrderSupportNumber("o1")).resolves.toBeNull();

    request.mockRejectedValueOnce(new ApiError(500, "boom"));
    await expect(getOrderSupportNumber("o1")).rejects.toBeInstanceOf(ApiError);
  });
});