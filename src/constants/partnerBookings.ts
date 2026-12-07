import type { StatusTone } from "@/components/ui/StatusBadge";
import type {
  PartnerBookingStatus,
  PartnerOrderStatus,
  PartnerReservationStatus,
} from "@/types";

export const PAGE_SIZE = 10;

export const ORDER_STATUSES: PartnerOrderStatus[] = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export const RESERVATION_STATUSES: PartnerReservationStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export const ORDER_TRANSITIONS: Record<PartnerOrderStatus, PartnerOrderStatus[]> =
  {
    PENDING: ["ACCEPTED", "REJECTED", "CANCELLED"],
    ACCEPTED: ["PREPARING", "CANCELLED"],
    PREPARING: ["READY"],
    READY: ["COMPLETED"],
    COMPLETED: [],
    REJECTED: [],
    CANCELLED: [],
  };

export const RESERVATION_TRANSITIONS: Record<
  PartnerReservationStatus,
  PartnerReservationStatus[]
> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

export const NEGATIVE_STATUSES: PartnerBookingStatus[] = [
  "REJECTED",
  "CANCELLED",
];

export const STATUS_TONES: Record<PartnerBookingStatus, StatusTone> = {
  PENDING: "warning",
  ACCEPTED: "info",
  PREPARING: "info",
  READY: "success",
  CONFIRMED: "success",
  COMPLETED: "neutral",
  REJECTED: "danger",
  CANCELLED: "danger",
};