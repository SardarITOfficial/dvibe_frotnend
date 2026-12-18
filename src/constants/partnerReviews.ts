import type { ComponentProps } from "react";

import type { StatusBadge } from "@/components/ui/StatusBadge";
import type { PartnerReviewStatus } from "@/types";

type BadgeTone = ComponentProps<typeof StatusBadge>["tone"];

export const REVIEWS_PAGE_SIZE = 20;

export const REVIEW_STATUS_IDS: readonly PartnerReviewStatus[] = [
  "PENDING",
  "APPROVED",
  "HIDDEN",
];

export const REVIEW_ACTION_IDS: readonly PartnerReviewStatus[] = [
  "APPROVED",
  "HIDDEN",
];

export const REVIEW_STATUS_TONES: Record<PartnerReviewStatus, BadgeTone> = {
  PENDING: "warning",
  APPROVED: "success",
  HIDDEN: "danger",
};