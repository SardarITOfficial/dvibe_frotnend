import { ORDER_POLL_INTERVAL_MS } from "@/constants/order";
import type { ReservationStatus } from "@/types";

export const RESERVATION_MAX_GUESTS = 20;
export const RESERVATION_MAX_DAYS_AHEAD = 90;

export const RESERVATION_POLL_INTERVAL_MS = ORDER_POLL_INTERVAL_MS;

export const RESERVATION_FINAL_STATUSES: readonly ReservationStatus[] = [
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export const RESERVATION_STATUS_TONE_CLASSES: Record<
  ReservationStatus,
  string
> = {
  PENDING: "bg-accent-soft text-ink",
  CONFIRMED: "bg-success/10 text-success",
  COMPLETED: "bg-success/10 text-success",
  REJECTED: "bg-danger/10 text-danger",
  CANCELLED: "bg-danger/10 text-danger",
};