"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import {
  FiArrowLeft,
  FiCreditCard,
  FiMapPin,
  FiMessageSquare,
  FiPhone,
  FiShoppingBag,
  FiTruck,
  FiUser,
} from "react-icons/fi";

import CartEmptyState from "@/components/sections/CartEmptyState";
import CartLineItem from "@/components/sections/CartLineItem";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ORDER_TYPES, PAYMENT_METHODS } from "@/constants/order";
import { useCart } from "@/hooks/useCart";
import { useFormErrors } from "@/hooks/useFormErrors";
import { createOrder } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/partnerClient";
import { getRestaurant, getRestaurantMenu } from "@/lib/api/restaurants";
import { Link, useRouter } from "@/lib/i18n/navigation";
import type { OrderType, PaymentMethod, RestaurantMenu } from "@/types";
import { buildOrderNotes, getCartTotal, getPricedLines } from "@/utils/cart";
import { isOrderFieldValid } from "@/validations/order.schema";
import { buildLoginHref } from "@/utils/redirect";
type LoadedCart = { menu: RestaurantMenu; restaurantName: string };

type CartFieldProps = {
  name: string;
  label: string;
  icon: ReactNode;
  error?: string;
  type?: string;
  autoComplete?: string;
  onChange: () => void;
};

function CartField({
  name,
  label,
  icon,
  error,
  type,
  autoComplete,
  onChange,
}: CartFieldProps) {
  const id = `cart-${name}`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-charcoal">
        {label}
      </label>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        variant="bare"
        icon={icon}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={onChange}
        wrapperClassName={[
          "h-12 rounded-xl border bg-background px-4 transition-colors focus-within:border-accent",
          error ? "border-danger" : "border-border",
        ].join(" ")}
      />
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-medium text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
type CartSelectFieldProps = {
  name: string;
  label: string;
  icon: ReactNode;
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
};

function CartSelectField({
  name,
  label,
  icon,
  options,
  value,
  onChange,
}: CartSelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-charcoal">{label}</span>
      <Select
        variant="bare"
        name={name}
        aria-label={label}
        icon={icon}
        options={options}
        value={value}
        onChange={onChange}
        wrapperClassName="h-12 rounded-xl border border-border bg-background px-4 transition-colors focus-within:border-accent"
      />
    </div>
  );
}
function CartSkeleton({ label }: { label: string }) {
  return (
    <div
      aria-busy
      className="container mx-auto grid gap-8 px-4 pb-16 lg:grid-cols-[1fr_24rem]"
    >
      <p role="status" className="sr-only">
        {label}
      </p>
      <div className="h-72 animate-pulse rounded-2xl bg-accent-soft" />
      <div className="h-96 animate-pulse rounded-2xl bg-accent-soft" />
    </div>
  );
}

export default function CartView() {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const router = useRouter();
  const { cart, updateQuantity, clear } = useCart();
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();

  const [loaded, setLoaded] = useState<LoadedCart>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>("TAKEAWAY");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const { restaurantId } = cart;

  useEffect(() => {
    if (!restaurantId) return;

    let active = true;

    Promise.all([
      getRestaurantMenu(restaurantId),
      getRestaurant(restaurantId),
    ]).then(([menu, restaurant]) => {
      if (active && menu && restaurant) {
        setLoaded({ menu, restaurantName: restaurant.name });
      }
    });

    return () => {
      active = false;
    };
  }, [restaurantId]);

  if (cart.lines.length === 0) return <CartEmptyState />;

  if (!loaded || loaded.menu.restaurantId !== restaurantId) {
    return <CartSkeleton label={t("loading")} />;
  }

  const { menu, restaurantName } = loaded;
  const priced = getPricedLines(cart.lines, menu.categories);
  const total = getCartTotal(priced);
  const itemCount = priced.reduce((sum, line) => sum + line.quantity, 0);

  const formatPrice = (amount: number) =>
    t("price", { amount: format.number(amount) });

  const clearFieldError = (field: string) => () => {
    clearError(field);
    clearError("form");
  };
  const orderTypeOptions = ORDER_TYPES.map((value) => ({
    value,
    label: t(`form.orderType.${value}`),
  }));
  const paymentOptions = PAYMENT_METHODS.map((value) => ({
    value,
    label: t(`form.payment.${value}`),
  }));

  const handleOrderTypeChange = (value: string) => {
    setOrderType(ORDER_TYPES.find((type) => type === value) ?? "TAKEAWAY");
    clearError("address");
    clearError("form");
  };

  const handlePaymentChange = (value: string) => {
    setPaymentMethod(
      PAYMENT_METHODS.find((method) => method === value) ?? "CASH",
    );
  };
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const data = new FormData(event.currentTarget);
    const values = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      note: String(data.get("note") ?? ""),
      orderType,
      address: String(data.get("address") ?? ""),
    };

    const fieldErrors: Record<string, string> = {};

    if (!isOrderFieldValid("name", values)) {
      fieldErrors.name = t("form.nameError");
    }
    if (!isOrderFieldValid("phone", values)) {
      fieldErrors.phone = t("form.phoneError");
    }
    if (!isOrderFieldValid("address", values)) {
      fieldErrors.address = t("form.addressError");
    }

    if (Object.keys(fieldErrors).length > 0) {
      setMultipleErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const order = await createOrder({
        restaurantId: menu.restaurantId,
        customerName: values.name.trim(),
        customerPhone: values.phone.trim(),
        notes: buildOrderNotes(values.note, priced),
        orderType,
        deliveryAddress: orderType === "DELIVERY" ? values.address.trim() : "",
        paymentMethod,
        items: cart.lines.map(({ menuItemId, quantity }) => ({
          menuItemId,
          quantity,
        })),
      });

      router.push(`/orders/${order.id}`);
      clear();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push(buildLoginHref("/cart"));
        return;
      }

      setFieldError(
        "form",
        t(
          error instanceof ApiError && error.status === 409
            ? "form.closedError"
            : "form.orderError",
        ),
      );
      setIsSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="cart-heading" className="pb-16 font-hero">
      <div className="container mx-auto flex flex-col gap-8 px-4">
        <div className="flex flex-col gap-3">
          <Link
            href={`/restaurants/${menu.restaurantId}`}
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-accent transition-opacity hover:opacity-80"
          >
            <FiArrowLeft size={16} aria-hidden />
            {t("backToMenu")}
          </Link>
          <h1
            id="cart-heading"
            className="text-3xl font-bold leading-[1.125] text-accent sm:text-4xl"
          >
            {t("title")}
          </h1>
          <p className="text-base text-muted">
            {t("subtitle", { count: itemCount, restaurant: restaurantName })}
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
          <section
            aria-labelledby="cart-summary-heading"
            className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
              <h2
                id="cart-summary-heading"
                className="text-lg font-bold text-charcoal"
              >
                {t("summary.title")}
              </h2>
              <Button
                type="button"
                onClick={clear}
                className="cursor-pointer text-sm font-medium text-muted transition-colors hover:text-danger"
              >
                {t("summary.clear")}
              </Button>
            </div>

            <ul className="divide-y divide-border">
              {priced.map(({ item, quantity, lineTotal }) => (
                <CartLineItem
                  key={item.id}
                  item={item}
                  quantity={quantity}
                  lineTotal={lineTotal}
                  onQuantityChange={(next) => updateQuantity(item.id, next)}
                />
              ))}
            </ul>
          </section>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-5 rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6 lg:sticky lg:top-32"
          >
            <h2 className="text-lg font-bold text-charcoal">
              {t("form.title")}
            </h2>

            <CartField
              name="name"
              type="text"
              autoComplete="name"
              label={t("form.nameLabel")}
              icon={<FiUser size={16} strokeWidth={1.5} />}
              error={errors.name}
              onChange={clearFieldError("name")}
            />
            <CartField
              name="phone"
              type="tel"
              autoComplete="tel"
              label={t("form.phoneLabel")}
              icon={<FiPhone size={16} strokeWidth={1.5} />}
              error={errors.phone}
              onChange={clearFieldError("phone")}
            />
            <CartSelectField
              name="orderType"
              label={t("form.orderTypeLabel")}
              icon={<FiTruck size={16} strokeWidth={1.5} />}
              options={orderTypeOptions}
              value={orderType}
              onChange={handleOrderTypeChange}
            />
            {orderType === "DELIVERY" && (
              <CartField
                name="address"
                type="text"
                autoComplete="street-address"
                label={t("form.addressLabel")}
                icon={<FiMapPin size={16} strokeWidth={1.5} />}
                error={errors.address}
                onChange={clearFieldError("address")}
              />
            )}
            <CartSelectField
              name="paymentMethod"
              label={t("form.paymentLabel")}
              icon={<FiCreditCard size={16} strokeWidth={1.5} />}
              options={paymentOptions}
              value={paymentMethod}
              onChange={handlePaymentChange}
            />
            <CartField
              name="note"
              type="text"
              label={t("form.noteLabel")}
              icon={<FiMessageSquare size={16} strokeWidth={1.5} />}
              error={errors.note}
              onChange={clearFieldError("note")}
            />

            <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm text-muted">
              <div className="flex items-center justify-between">
                <dt>{t("summary.items")}</dt>
                <dd className="font-medium text-charcoal">{itemCount}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-base font-semibold text-charcoal">
                  {t("total")}
                </dt>
                <dd className="text-xl font-bold text-accent">
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>

            {errors.form && (
              <p role="alert" className="text-sm font-medium text-danger">
                {errors.form}
              </p>
            )}

            <div className="flex flex-col gap-3">
              <Button
                type="submit"
                variant="accent"
                disabled={isSubmitting}
                className="w-full"
              >
                <FiShoppingBag size={18} aria-hidden />
                {t("form.submit")}
              </Button>
              <p className="text-center text-xs leading-relaxed text-muted">
                {t("form.direct", { restaurant: restaurantName })}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
