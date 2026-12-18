import type { PartnerReview, PartnerReviewList, PartnerReviewStatus } from "@/types";

import { ApiError, request } from "./partnerClient";

type ListParams = {
  status?: PartnerReviewStatus | undefined;
  page: number;
  limit: number;
};

export async function listPartnerReviews(
  params: ListParams,
): Promise<PartnerReviewList | null> {
  try {
    return await request<PartnerReviewList>({
      url: "/partner/reviews",
      method: "GET",
      params,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function updatePartnerReviewStatus(
  id: string,
  status: Extract<PartnerReviewStatus, "APPROVED" | "HIDDEN">,
) {
  return request<PartnerReview>({
    url: `/partner/reviews/${id}/status`,
    method: "PATCH",
    data: { status },
  });
}