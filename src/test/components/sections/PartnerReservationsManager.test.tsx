import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import PartnerReservationsManager from "@/components/sections/PartnerReservationsManager";
import { listPartnerReservations } from "@/lib/api/partnerReservations";
import { renderWithIntl } from "@/test/utils/renderWithIntl";

vi.mock("@/lib/api/partnerReservations", () => ({
  listPartnerReservations: vi.fn(),
  updatePartnerReservationStatus: vi.fn(),
}));

const listMock = vi.mocked(listPartnerReservations);

describe("PartnerReservationsManager date filter", () => {
  beforeEach(() => {
    listMock.mockReset();
    listMock.mockResolvedValue({
      reservations: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
  });

  it("has a label and a description", async () => {
    renderWithIntl(<PartnerReservationsManager />);

    const input = await screen.findByLabelText("Reservation date");

    expect(input.getAttribute("aria-describedby")).toBe(
      "reservation-date-hint",
    );
    expect(document.getElementById("reservation-date-hint")).not.toBeNull();
  });

  it("filters by the selected date and clears it", async () => {
    renderWithIntl(<PartnerReservationsManager />);

    const input = await screen.findByLabelText("Reservation date");
    fireEvent.change(input, { target: { value: "2026-12-25" } });

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ date: "2026-12-25", page: 1 }),
      ),
    );

    fireEvent.click(
      await screen.findByRole("button", { name: /clear/i }),
    );

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ date: undefined }),
      ),
    );
  });
});