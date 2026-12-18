export type PartnerEventStatus = "DRAFT" | "PUBLISHED";

export type PartnerEvent = {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  startTime: string;
  endTime: string | null;
  image: string | null;
  capacity: number | null;
  status: PartnerEventStatus;
};

export type PartnerEventInput = Omit<PartnerEvent, "id">;

export type PartnerEventUpdate = Partial<PartnerEventInput>;