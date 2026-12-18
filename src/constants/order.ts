import type { OrderStatus, OrderType, PaymentMethod } from "@/types";

export const ORDER_TYPES: readonly OrderType[] = ["TAKEAWAY", "DELIVERY"];

export const PAYMENT_METHODS: readonly PaymentMethod[] = ["CASH"];

export const ORDER_POLL_INTERVAL_MS = 15_000;

export const ORDER_FINAL_STATUSES: readonly OrderStatus[] = [
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export const ORDER_STATUS_TONE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-accent-soft text-ink",
  ACCEPTED: "bg-accent-soft text-accent",
  PREPARING: "bg-accent-soft text-accent",
  READY: "bg-success/10 text-success",
  COMPLETED: "bg-success/10 text-success",
  REJECTED: "bg-danger/10 text-danger",
  CANCELLED: "bg-danger/10 text-danger",
};