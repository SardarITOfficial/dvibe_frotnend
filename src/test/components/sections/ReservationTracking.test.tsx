import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";

import ReservationTracking from "@/components/sections/ReservationTracking";
import { getReservation } from "@/lib/api/reservations";
import { getRestaurantMenu } from "@/lib/api/restaurants";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";
import type { Reservation, RestaurantMenu } from "@/types";

vi.mock("@/lib/api/reservations", () => ({ getReservation: vi.fn() }));
vi.mock("@/lib/api/restaurants", () => ({ getRestaurantMenu: vi.fn() }));

const t = messages.Reservation;

const reservation: Reservation = {
  id: "res-1",
  restaurantId: "r1",
  customerName: "Ana Silva",
  customerPhone: "+238 999 10 01",
  reservationDate: "2099-12-31",
  reservationTime: "19:30",
  guestCount: 4,
  specialRequest: "Window table",
  status: "PENDING",
  createdAt: "2026-12-19T10:00:00.000Z",
};

function mockMenu(whatsapp: string) {
  vi.mocked(getRestaurantMenu).mockResolvedValue({
    whatsapp,
  } as RestaurantMenu);
}

describe("ReservationTracking", () => {
  beforeEach(() => {
    vi.mocked(getReservation).mockReset();
    vi.mocked(getRestaurantMenu).mockReset();
  });

  it("should show the reservation details and status", async () => {
    vi.mocked(getReservation).mockResolvedValue(reservation);
    mockMenu("+238 999 20 01");

    renderWithIntl(<ReservationTracking reservationId="res-1" />);

    expect(
      await screen.findByRole("heading", { level: 1, name: t.tracking.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(t.tracking.status.PENDING)).toBeInTheDocument();
    expect(screen.getByText("Ana Silva")).toBeInTheDocument();
    expect(screen.getByText("19:30")).toBeInTheDocument();
    expect(screen.getByText(/December 31, 2099/)).toBeInTheDocument();
    expect(screen.getByText("Window table")).toBeInTheDocument();
  });

  it("should show the updated status label", async () => {
    vi.mocked(getReservation).mockResolvedValue({
      ...reservation,
      status: "CONFIRMED",
    });
    mockMenu("+238 999 20 01");

    renderWithIntl(<ReservationTracking reservationId="res-1" />);

    expect(
      await screen.findByText(t.tracking.status.CONFIRMED),
    ).toBeInTheDocument();
  });

  it("should link to the restaurant on WhatsApp", async () => {
    vi.mocked(getReservation).mockResolvedValue(reservation);
    mockMenu("+238 999 20 01");

    renderWithIntl(<ReservationTracking reservationId="res-1" />);

    const link = await screen.findByRole("link", {
      name: t.tracking.contact.cta,
    });
    const url = new URL(link.getAttribute("href") ?? "");

    expect(url.origin + url.pathname).toBe("https://wa.me/2389992001");
    expect(url.searchParams.get("text")).toContain("19:30");
  });

  it("should hide the contact button when the restaurant has no WhatsApp", async () => {
    vi.mocked(getReservation).mockResolvedValue(reservation);
    mockMenu("");

    renderWithIntl(<ReservationTracking reservationId="res-1" />);

    await screen.findByText(t.tracking.status.PENDING);
    await waitFor(() => expect(getRestaurantMenu).toHaveBeenCalled());

    expect(
      screen.queryByRole("link", { name: t.tracking.contact.cta }),
    ).not.toBeInTheDocument();
  });

  it("should show an error when the reservation cannot be loaded", async () => {
    vi.mocked(getReservation).mockRejectedValue(new Error("not found"));

    renderWithIntl(<ReservationTracking reservationId="res-1" />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      t.tracking.loadFailed,
    );
  });
});