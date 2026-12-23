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

    const trigger = await screen.findByRole("button", {
      name: /reservation date/i,
    });

    expect(trigger.getAttribute("aria-describedby")).toBe(
      "reservation-date-hint",
    );
  });

  it("filters by the selected date and clears it", async () => {
    renderWithIntl(<PartnerReservationsManager />);
    const open = async () =>
      fireEvent.click(
        await screen.findByRole("button", { name: /reservation date/i }),
      );

    await open();
    fireEvent.click(screen.getByRole("button", { name: /^today$/i }));

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({
          date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
          page: 1,
        }),
      ),
    );

    await open();
    fireEvent.click(screen.getByRole("button", { name: /clear/i }));

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ date: undefined }),
      ),
    );
  });
});
