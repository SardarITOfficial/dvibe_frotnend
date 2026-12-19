import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "@/lib/api/partnerClient";
import RestaurantReservation from "@/components/sections/RestaurantReservation";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";
import { getTodayDateString } from "@/utils/taxi";

const { push, createReservation } = vi.hoisted(() => ({
  push: vi.fn(),
  createReservation: vi.fn(),
}));

vi.mock("@/lib/api/reservations", () => ({ createReservation }));
vi.mock("@/lib/i18n/navigation", () => ({ useRouter: () => ({ push }) }));

const t = messages.Reservation;

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(t.fields.date), getTodayDateString());
  await user.type(screen.getByLabelText(t.fields.time), "19:30");
  await user.type(screen.getByLabelText(t.fields.guests), "4");
  await user.type(screen.getByLabelText(t.fields.name), "Ana Silva");
  await user.type(screen.getByLabelText(t.fields.phone), "+238 999 10 01");
}

describe("RestaurantReservation", () => {
  beforeEach(() => {
    push.mockReset();
    createReservation.mockReset();
  });

  it("should show an error for each invalid field on submit", async () => {
    const user = userEvent.setup();

    renderWithIntl(<RestaurantReservation restaurantId="r1" />);
    await user.click(screen.getByRole("button", { name: t.submit }));

    expect(screen.getByText(t.errors.date)).toBeInTheDocument();
    expect(screen.getByText(t.errors.time)).toBeInTheDocument();
    expect(screen.getByText(t.errors.guests)).toBeInTheDocument();
    expect(screen.getByText(t.errors.name)).toBeInTheDocument();
    expect(screen.getByText(t.errors.phone)).toBeInTheDocument();
    expect(createReservation).not.toHaveBeenCalled();
  });

  it("should save the reservation and open its status page", async () => {
    const user = userEvent.setup();
    createReservation.mockResolvedValue({ id: "res-1" });

    renderWithIntl(<RestaurantReservation restaurantId="r1" />);
    await fillForm(user);
    await user.type(screen.getByLabelText(t.fields.note), "Window table");
    await user.click(screen.getByRole("button", { name: t.submit }));

    expect(createReservation).toHaveBeenCalledWith({
      restaurantId: "r1",
      customerName: "Ana Silva",
      customerPhone: "+238 999 10 01",
      reservationDate: getTodayDateString(),
      reservationTime: "19:30",
      guestCount: 4,
      specialRequest: "Window table",
    });
    expect(push).toHaveBeenCalledWith("/reservations/res-1");
  });

  it("should send a null special request when the note is empty", async () => {
    const user = userEvent.setup();
    createReservation.mockResolvedValue({ id: "res-1" });

    renderWithIntl(<RestaurantReservation restaurantId="r1" />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: t.submit }));

    expect(createReservation).toHaveBeenCalledWith(
      expect.objectContaining({ specialRequest: null }),
    );
  });

  it("should show a form error and stay on the page when saving fails", async () => {
    const user = userEvent.setup();
    createReservation.mockRejectedValue(new Error("failed"));

    renderWithIntl(<RestaurantReservation restaurantId="r1" />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: t.submit }));

    expect(await screen.findByText(t.errors.form)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: t.submit })).toBeEnabled();
  });
  it("should send the user to login when the session has expired", async () => {
    const user = userEvent.setup();
    createReservation.mockRejectedValue(new ApiError(401, "Unauthorized"));

    renderWithIntl(<RestaurantReservation restaurantId="r1" />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: t.submit }));

    expect(push).toHaveBeenCalledWith(
      "/login?next=%2Frestaurants%2Fr1%2Freservation",
    );
    expect(screen.queryByText(t.errors.form)).not.toBeInTheDocument();
  });
});
