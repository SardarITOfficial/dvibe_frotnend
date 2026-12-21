import type { AdminEventInput } from "./admin";

export type PartnerEventStatus = "DRAFT" | "PUBLISHED";

export type PartnerEventInput = Omit<AdminEventInput, "status"> & {
  capacity: number | null;
  status: PartnerEventStatus;
};

export type PartnerEvent = PartnerEventInput & { id: string };

export type PartnerEventUpdate = Partial<PartnerEventInput>;