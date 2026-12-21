import type { PartnerEventInput } from "@/types";
import { buildEventPayload, type EventRows } from "@/utils/admin";

export function buildPartnerEventPayload(
  data: FormData,
  rows: EventRows,
): PartnerEventInput {
  const capacity = String(data.get("capacity") ?? "").trim();

  return {
    ...buildEventPayload(data, rows),
    capacity: capacity === "" ? null : Number(capacity),
    status: data.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
  };
}