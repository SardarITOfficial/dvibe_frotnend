import { describe, expect, it } from "vitest";

import { buildPartnerEventPayload } from "@/utils/partnerEvent";

function buildForm(values: Record<string, string>) {
  const data = new FormData();

  for (const [key, value] of Object.entries(values)) data.set(key, value);

  return data;
}

describe("buildPartnerEventPayload", () => {
  it("maps empty optional fields to null", () => {
    const payload = buildPartnerEventPayload(
      buildForm({
        title: "  Live night ",
        description: " ",
        eventDate: "2026-12-20",
        startTime: "20:00",
        endTime: "",
        capacity: "",
        status: "DRAFT",
      }),
    );

    expect(payload).toEqual({
      title: "Live night",
      description: null,
      eventDate: "2026-12-20",
      startTime: "20:00",
      endTime: null,
      image: null,
      capacity: null,
      status: "DRAFT",
    });
  });

  it("keeps the image URL and trims it", () => {
    const payload = buildPartnerEventPayload(
      buildForm({
        title: "Live night",
        description: "",
        eventDate: "2026-12-20",
        startTime: "20:00",
        endTime: "",
        image: " /uploads/photo.png ",
        capacity: "",
        status: "DRAFT",
      }),
    );

    expect(payload.image).toBe("/uploads/photo.png");
  });

  it("converts capacity to a number and keeps the published status", () => {
    const payload = buildPartnerEventPayload(
      buildForm({
        title: "Live night",
        description: "Morna",
        eventDate: "2026-12-20",
        startTime: "20:00",
        endTime: "23:00",
        capacity: "40",
        status: "PUBLISHED",
      }),
    );

    expect(payload.capacity).toBe(40);
    expect(payload.endTime).toBe("23:00");
    expect(payload.status).toBe("PUBLISHED");
  });
});