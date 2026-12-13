"use client";

import { useAsyncResource } from "@/hooks/useAsyncResource";
import { listPartnerOrders } from "@/lib/api/partnerOrders";

const MAX_DISPLAY_COUNT = 99;

const fetchPendingOrders = () =>
  listPartnerOrders({ status: "PENDING", page: 1, limit: 1 });

export default function PartnerOrdersBadge() {
  const { data } = useAsyncResource(fetchPendingOrders);
  const total = data?.pagination.total ?? 0;

  if (total === 0) return null;

  return (
    <span className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-bold leading-5 text-background">
      {total > MAX_DISPLAY_COUNT ? `${MAX_DISPLAY_COUNT}+` : total}
    </span>
  );
}