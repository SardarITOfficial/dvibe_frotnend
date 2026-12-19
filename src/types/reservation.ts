import type { PartnerReservation } from "./partnerBookings";

export type ReservationStatus = PartnerReservation["status"];
export type Reservation = PartnerReservation & { restaurantId: string };

export type CreateReservationInput = {
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  specialRequest: string | null;
};