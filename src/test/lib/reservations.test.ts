import { beforeEach, describe, expect, it, vi } from "vitest";

import { request } from "@/lib/api/partnerClient";
import { createReservation, getReservation } from "@/lib/api/reservations";
import type { CreateReservationInput } from "@/types";

vi.mock("@/lib/api/partnerClient", () => ({ request: vi.fn() }));

const input: CreateReservationInput = {
  restaurantId: "r1",
  customerName: "Ana Silva",
  customerPhone: "+238 999 10 01",
  reservationDate: "2099-12-31",
  reservationTime: "19:30",
  guestCount: 4,
  specialRequest: null,
};

describe("reservations api", () => {
  beforeEach(() => {
    vi.mocked(request).mockReset();
  });

  it("should post the reservation to /reservations", async () => {
    vi.mocked(request).mockResolvedValue({ id: "res-1" });

    await createReservation(input);

    expect(request).toHaveBeenCalledWith({
      url: "/reservations",
      method: "POST",
      data: input,
    });
  });

  it("should fetch a reservation by id", async () => {
    vi.mocked(request).mockResolvedValue({ id: "res-1" });

    await getReservation("res-1");

    expect(request).toHaveBeenCalledWith({
      url: "/reservations/res-1",
      method: "GET",
    });
  });
});