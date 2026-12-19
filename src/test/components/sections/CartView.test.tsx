import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import type { AnchorHTMLAttributes } from "react";
import CartView from "@/components/sections/CartView";
import { createOrder } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/partnerClient";
import { getRestaurant, getRestaurantMenu } from "@/lib/api/restaurants";
import type { RestaurantItem } from "@/mocks/restaurants";
import { store } from "@/state/redux/store";
import { addItem, clearCart } from "@/state/redux/slices/cartSlice";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";
import type { Order } from "@/types";

const push = vi.hoisted(() => vi.fn());

vi.mock("@/lib/i18n/navigation", () => ({
  useRouter: () => ({ push }),
  Link: ({
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props} />
  ),
}));

vi.mock("@/lib/api/restaurants", () => ({
  getRestaurant: vi.fn(),
  getRestaurantMenu: vi.fn(),
}));

vi.mock("@/lib/api/orders", () => ({ createOrder: vi.fn() }));

const t = messages.Cart;
const DISH = "Cuscuz with Milk";
const RESTAURANT_ID = "r1";
const MENU_ITEM_ID = "i1";

const renderCart = () =>
  renderWithIntl(
    <Provider store={store}>
      <CartView />
    </Provider>,
  );

const addDish = () =>
  store.dispatch(
    addItem({ restaurantId: RESTAURANT_ID, menuItemId: MENU_ITEM_ID }),
  );
const chooseDelivery = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(
    screen.getByRole("combobox", { name: t.form.orderTypeLabel }),
  );
  await user.click(
    screen.getByRole("option", { name: t.form.orderType.DELIVERY }),
  );
};

describe("CartView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    store.dispatch(clearCart());
    vi.mocked(getRestaurant).mockResolvedValue({
      name: "Casa Tchicau",
    } as RestaurantItem);
    vi.mocked(getRestaurantMenu).mockResolvedValue({
      restaurantId: RESTAURANT_ID,
      whatsapp: "+238 000 00 03",
      categories: [
        {
          id: "c1",
          name: "Breakfast",
          items: [
            {
              id: MENU_ITEM_ID,
              name: DISH,
              description: "",
              price: 400,
              isAvailable: true,
            },
          ],
        },
      ],
    });
  });

  it("should render the empty state when the cart has no items", () => {
    renderCart();

    expect(
      screen.getByRole("heading", { level: 1, name: t.empty.title }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.empty.cta })).toBeInTheDocument();
  });

  it("should render the cart items and the pickup form", async () => {
    addDish();
    renderCart();

    expect(
      await screen.findByRole("heading", { level: 1, name: t.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(DISH)).toBeInTheDocument();
    expect(screen.getByLabelText(t.form.nameLabel)).toBeInTheDocument();
    expect(screen.getByLabelText(t.form.phoneLabel)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t.form.submit })).toHaveAttribute(
      "type",
      "submit",
    );
  });

  it("should show a message for each invalid field on submit", async () => {
    const user = userEvent.setup();

    addDish();
    renderCart();

    await user.click(
      await screen.findByRole("button", { name: t.form.submit }),
    );

    expect(screen.getByText(t.form.nameError)).toBeInTheDocument();
    expect(screen.getByText(t.form.phoneError)).toBeInTheDocument();
    expect(screen.getByLabelText(t.form.nameLabel)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(createOrder).not.toHaveBeenCalled();
  });

  it("should clear a field error when the user types in that field", async () => {
    const user = userEvent.setup();

    addDish();
    renderCart();

    await user.click(
      await screen.findByRole("button", { name: t.form.submit }),
    );
    await user.type(screen.getByLabelText(t.form.nameLabel), "Ana");

    expect(screen.queryByText(t.form.nameError)).not.toBeInTheDocument();
  });

  it("should show the empty state after removing the last item", async () => {
    const user = userEvent.setup();

    addDish();
    renderCart();

    await user.click(
      await screen.findByRole("button", {
        name: t.removeLabel.replace("{dish}", DISH),
      }),
    );

    expect(
      screen.getByRole("heading", { level: 1, name: t.empty.title }),
    ).toBeInTheDocument();
  });

  it("should place the order through the backend and open the order page", async () => {
    const user = userEvent.setup();

    vi.mocked(createOrder).mockResolvedValue({ id: "o1" } as Order);
    addDish();
    renderCart();

    await user.type(await screen.findByLabelText(t.form.nameLabel), "Ana");
    await user.type(screen.getByLabelText(t.form.phoneLabel), "+238 991 00 00");
    await user.click(screen.getByRole("button", { name: t.form.submit }));

    await waitFor(() =>
      expect(createOrder).toHaveBeenCalledWith({
        restaurantId: RESTAURANT_ID,
        customerName: "Ana",
        customerPhone: "+238 991 00 00",
        notes: "",
        orderType: "TAKEAWAY",
        deliveryAddress: "",
        paymentMethod: "CASH",
        items: [{ menuItemId: MENU_ITEM_ID, quantity: 1 }],
      }),
    );
    expect(push).toHaveBeenCalledWith("/orders/o1");

    expect(
      await screen.findByRole("heading", { level: 1, name: t.empty.title }),
    ).toBeInTheDocument();
  });

  it("should tell the customer when the restaurant is not accepting orders", async () => {
    const user = userEvent.setup();

    vi.mocked(createOrder).mockRejectedValue(new ApiError(409, "closed"));
    addDish();
    renderCart();

    await user.type(await screen.findByLabelText(t.form.nameLabel), "Ana");
    await user.type(screen.getByLabelText(t.form.phoneLabel), "+238 991 00 00");
    await user.click(screen.getByRole("button", { name: t.form.submit }));

    expect(await screen.findByText(t.form.closedError)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: t.form.submit })).toBeEnabled();
  });

  it("should keep the cart and show an error when the order fails", async () => {
    const user = userEvent.setup();

    vi.mocked(createOrder).mockRejectedValue(new ApiError(500, "boom"));
    addDish();
    renderCart();

    await user.type(await screen.findByLabelText(t.form.nameLabel), "Ana");
    await user.type(screen.getByLabelText(t.form.phoneLabel), "+238 991 00 00");
    await user.click(screen.getByRole("button", { name: t.form.submit }));

    expect(await screen.findByText(t.form.orderError)).toBeInTheDocument();
    expect(screen.getByText(DISH)).toBeInTheDocument();
  });
  it("should show the order type and payment fields, with the address hidden for takeaway", async () => {
    addDish();
    renderCart();

    expect(
      await screen.findByRole("combobox", { name: t.form.orderTypeLabel }),
    ).toHaveTextContent(t.form.orderType.TAKEAWAY);
    expect(
      screen.getByRole("combobox", { name: t.form.paymentLabel }),
    ).toHaveTextContent(t.form.payment.CASH);
    expect(
      screen.queryByLabelText(t.form.addressLabel),
    ).not.toBeInTheDocument();
  });

  it("should show the address field only while delivery is selected", async () => {
    const user = userEvent.setup();

    addDish();
    renderCart();

    await screen.findByRole("combobox", { name: t.form.orderTypeLabel });
    await chooseDelivery(user);

    expect(screen.getByLabelText(t.form.addressLabel)).toBeInTheDocument();

    await user.click(
      screen.getByRole("combobox", { name: t.form.orderTypeLabel }),
    );
    await user.click(
      screen.getByRole("option", { name: t.form.orderType.TAKEAWAY }),
    );

    expect(
      screen.queryByLabelText(t.form.addressLabel),
    ).not.toBeInTheDocument();
  });

  it("should require an address for delivery orders", async () => {
    const user = userEvent.setup();

    addDish();
    renderCart();

    await user.type(await screen.findByLabelText(t.form.nameLabel), "Ana");
    await user.type(screen.getByLabelText(t.form.phoneLabel), "+238 991 00 00");
    await chooseDelivery(user);
    await user.click(screen.getByRole("button", { name: t.form.submit }));

    expect(screen.getByText(t.form.addressError)).toBeInTheDocument();
    expect(createOrder).not.toHaveBeenCalled();
  });

  it("should send the delivery address and payment method with the order", async () => {
    const user = userEvent.setup();

    vi.mocked(createOrder).mockResolvedValue({ id: "o1" } as Order);
    addDish();
    renderCart();

    await user.type(await screen.findByLabelText(t.form.nameLabel), "Ana");
    await user.type(screen.getByLabelText(t.form.phoneLabel), "+238 991 00 00");
    await chooseDelivery(user);
    await user.type(
      screen.getByLabelText(t.form.addressLabel),
      "Rua de Lisboa 12",
    );
    await user.click(screen.getByRole("button", { name: t.form.submit }));

    await waitFor(() =>
      expect(createOrder).toHaveBeenCalledWith({
        restaurantId: RESTAURANT_ID,
        customerName: "Ana",
        customerPhone: "+238 991 00 00",
        notes: "",
        orderType: "DELIVERY",
        deliveryAddress: "Rua de Lisboa 12",
        paymentMethod: "CASH",
        items: [{ menuItemId: MENU_ITEM_ID, quantity: 1 }],
      }),
    );
  });
  it("should send the user to login and keep the cart when the session has expired", async () => {
    const user = userEvent.setup();

    vi.mocked(createOrder).mockRejectedValue(new ApiError(401, "Unauthorized"));
    addDish();
    renderCart();

    await user.type(await screen.findByLabelText(t.form.nameLabel), "Ana");
    await user.type(screen.getByLabelText(t.form.phoneLabel), "+238 991 00 00");
    await user.click(screen.getByRole("button", { name: t.form.submit }));

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/login?next=%2Fcart"),
    );
    expect(screen.queryByText(t.form.orderError)).not.toBeInTheDocument();
    expect(screen.getByText(DISH)).toBeInTheDocument();
  });
});
