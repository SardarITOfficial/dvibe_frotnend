import type {
  PaginatedPartnerOrders,
  PartnerOrder,
  PartnerOrderStatus,
} from "@/types";

import { ApiError, request } from "./partnerClient";

type ListPartnerOrdersParams = {
  status?: PartnerOrderStatus;
  page: number;
  limit: number;
};

export async function listPartnerOrders(
  params: ListPartnerOrdersParams,
): Promise<PaginatedPartnerOrders | null> {
  try {
    return await request<PaginatedPartnerOrders>({
      url: "/partner/orders",
      method: "GET",
      params,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function updatePartnerOrderStatus(
  id: string,
  status: PartnerOrderStatus,
) {
  return request<PartnerOrder>({
    url: `/partner/orders/${id}/status`,
    method: "PATCH",
    data: { status },
  });
}