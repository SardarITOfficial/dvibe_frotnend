import type {
  PaginatedPartnerOrders,
  PartnerOrder,
  PartnerOrderStatus,
  PartnerSalesSummary,
  SalesPeriod,
} from "@/types";
import { getPartnerRestaurant } from "./partnerRestaurant";
import { ApiError, request } from "./partnerClient";

type ListPartnerOrdersParams = {
  status?: PartnerOrderStatus;
  page: number;
  limit: number;
};

const DASHBOARD_PAGE_SIZE = 50;
const DASHBOARD_MAX_PAGES = 4;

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

export async function countPartnerOrders(status: PartnerOrderStatus) {
  const result = await listPartnerOrders({ status, page: 1, limit: 1 });

  return result?.pagination.total ?? 0;
}

export async function listRecentPartnerOrders(): Promise<PartnerOrder[]> {
  const orders: PartnerOrder[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && page <= DASHBOARD_MAX_PAGES) {
    const result = await listPartnerOrders({
      page,
      limit: DASHBOARD_PAGE_SIZE,
    });

    if (!result) break;

    orders.push(...result.orders);
    totalPages = result.pagination.totalPages;
    page += 1;
  }

  return orders;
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

export async function getPartnerSalesSummary(
  period: SalesPeriod,
): Promise<PartnerSalesSummary | null> {
  try {
    return await request<PartnerSalesSummary>({
      url: "/partner/orders/summary",
      method: "GET",
      params: { period },
    });
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 404 &&
      !(await getPartnerRestaurant())
    ) {
      return null;
    }
    throw error;
  }
}