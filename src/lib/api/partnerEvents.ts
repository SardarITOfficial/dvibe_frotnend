import type {
  PartnerEvent,
  PartnerEventInput,
  PartnerEventUpdate,
} from "@/types";

import { ApiError, request } from "./partnerClient";

export async function getPartnerEvents(): Promise<PartnerEvent[] | null> {
  try {
    return await request<PartnerEvent[]>({
      url: "/partner/events",
      method: "GET",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function createPartnerEvent(input: PartnerEventInput) {
  return request<PartnerEvent>({
    url: "/partner/events",
    method: "POST",
    data: input,
  });
}

export function updatePartnerEvent(id: string, input: PartnerEventUpdate) {
  return request<PartnerEvent>({
    url: `/partner/events/${id}`,
    method: "PATCH",
    data: input,
  });
}

export function deletePartnerEvent(id: string) {
  return request<null>({
    url: `/partner/events/${id}`,
    method: "DELETE",
  });
}