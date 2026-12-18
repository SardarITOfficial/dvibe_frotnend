import { ApiError, request } from "@/lib/api/partnerClient";
import type {
  CreateOrderInput,
  CreateOrderReviewInput,
  Order,
  OrderReview,
  OrderReviewState,
} from "@/types";

export function createOrder(input: CreateOrderInput) {
  return request<Order>({ url: "/orders", method: "POST", data: input });
}

export function getOrder(id: string) {
  return request<Order>({ url: `/orders/${id}`, method: "GET" });
}

export function getOrderReview(id: string) {
  return request<OrderReviewState>({
    url: `/orders/${id}/review`,
    method: "GET",
  });
}

export function createOrderReview(id: string, data: CreateOrderReviewInput) {
  return request<OrderReview>({
    url: `/orders/${id}/review`,
    method: "POST",
    data,
  });
}

export async function getOrderSupportNumber(
  id: string,
): Promise<string | null> {
  try {
    const { whatsappNumber } = await request<{ whatsappNumber: string }>({
      url: `/orders/${id}/whatsapp`,
      method: "GET",
    });

    return whatsappNumber;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}