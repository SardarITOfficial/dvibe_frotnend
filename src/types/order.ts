import type { PartnerOrder } from "./partnerBookings";

export type OrderStatus = PartnerOrder["status"];
export type OrderType = PartnerOrder["orderType"];

export type PaymentMethod = PartnerOrder["paymentMethod"];
export type Order = PartnerOrder & { restaurantId: string };

export type CreateOrderInput = {
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  orderType: OrderType;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  items: { menuItemId: string; quantity: number }[];
};

export type OrderReview = {
  id: string;
  rating: number;
  comment: string | null;
  status: "PENDING" | "APPROVED" | "HIDDEN";
};

export type OrderReviewState = {
  canReview: boolean;
  review: OrderReview | null;
};

export type CreateOrderReviewInput = {
  rating: number;
  comment: string;
};
