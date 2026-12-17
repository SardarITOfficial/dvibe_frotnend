import type {
  PaginatedPartnerReservations,
  PartnerReservation,
  PartnerReservationStatus,
} from "@/types";

import { ApiError, request } from "./partnerClient";

type ListPartnerReservationsParams = {
  status?: PartnerReservationStatus;
  date?: string;
  page: number;
  limit: number;
};

export async function listPartnerReservations(
  params: ListPartnerReservationsParams,
): Promise<PaginatedPartnerReservations | null> {
  try {
    return await request<PaginatedPartnerReservations>({
      url: "/partner/reservations",
      method: "GET",
      params,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function countPartnerReservations(
  status: PartnerReservationStatus,
) {
  const result = await listPartnerReservations({ status, page: 1, limit: 1 });

  return result?.pagination.total ?? 0;
}

export function updatePartnerReservationStatus(
  id: string,
  status: PartnerReservationStatus,
) {
  return request<PartnerReservation>({
    url: `/partner/reservations/${id}/status`,
    method: "PATCH",
    data: { status },
  });
}