import { request } from "@/lib/api/partnerClient";
import type { CreateReservationInput, Reservation } from "@/types";

export function createReservation(input: CreateReservationInput) {
  return request<Reservation>({
    url: "/reservations",
    method: "POST",
    data: input,
  });
}

export function getReservation(id: string) {
  return request<Reservation>({ url: `/reservations/${id}`, method: "GET" });
}