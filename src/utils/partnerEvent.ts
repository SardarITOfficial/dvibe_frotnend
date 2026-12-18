import type { PartnerEventInput } from "@/types";
import { readFields } from "@/utils/partnerMenu";

export function buildPartnerEventPayload(data: FormData): PartnerEventInput {
  const fields = readFields(data, [
    "title",
    "description",
    "eventDate",
    "startTime",
    "endTime",
    "image",
    "capacity",
    "status",
  ]);
  const capacity = fields.capacity.trim();

  return {
    title: fields.title.trim(),
    description: fields.description.trim() || null,
    eventDate: fields.eventDate,
    startTime: fields.startTime,
    endTime: fields.endTime || null,
    image: fields.image.trim() || null,
    capacity: capacity === "" ? null : Number(capacity),
    status: fields.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
  };
}