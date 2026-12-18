"use client";

import { useEffect, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa";

import OrderReviewForm from "@/components/sections/OrderReviewForm";
import { Button } from "@/components/ui/Button";
import {
  ORDER_FINAL_STATUSES,
  ORDER_POLL_INTERVAL_MS,
  ORDER_STATUS_TONE_CLASSES,
} from "@/constants/order";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import { getOrder, getOrderSupportNumber } from "@/lib/api/orders";
import { buildWhatsAppHref } from "@/utils/whatsapp";

type OrderTrackingProps = { orderId: string };

export default function OrderTracking({ orderId }: OrderTrackingProps) {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const [reloadToken, setReloadToken] = useState(0);

  const { data: order, hasError } = useKeyedResource(
    `${orderId}|${reloadToken}`,
    () => getOrder(orderId),
  );
  const { data: supportNumber } = useKeyedResource(`support|${orderId}`, () =>
    getOrderSupportNumber(orderId),
  );

  const isFinal = order ? ORDER_FINAL_STATUSES.includes(order.status) : false;

  useEffect(() => {
    if (isFinal) return;

    const id = setInterval(
      () => setReloadToken((previous) => previous + 1),
      ORDER_POLL_INTERVAL_MS,
    );

    return () => clearInterval(id);
  }, [isFinal]);

  if (!order) {
    return (
      <section className="pb-16 font-hero">
        <div className="container mx-auto px-4">
          <p
            role={hasError ? "alert" : "status"}
            className={hasError ? "text-danger" : "text-muted"}
          >
            {hasError ? t("order.loadFailed") : t("loading")}
          </p>
        </div>
      </section>
    );
  }

  const formatPrice = (amount: string) =>
    t("price", { amount: format.number(Number(amount)) });

  return (
    <section aria-labelledby="order-heading" className="pb-16 font-hero">
      <div className="container mx-auto flex max-w-3xl flex-col gap-6 px-4">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-sun">
            {t("order.eyebrow")}
          </p>
          <h1
            id="order-heading"
            className="text-3xl font-bold leading-[1.125] text-accent sm:text-4xl"
          >
            {t("order.title", { orderNumber: order.orderNumber })}
          </h1>
          <p className="text-base text-muted">
            {t("order.subtitle", {
              date: format.dateTime(new Date(order.createdAt), {
                dateStyle: "medium",
                timeStyle: "short",
              }),
            })}
          </p>
          <span
            role="status"
            className={`inline-flex w-fit items-center rounded-full px-4 py-1.5 text-sm font-semibold ${ORDER_STATUS_TONE_CLASSES[order.status]}`}
          >
            {t(`order.status.${order.status}`)}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <h2 className="border-b border-border px-5 py-4 text-lg font-bold text-charcoal">
            {t("order.items")}
          </h2>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
              >
                <span className="text-charcoal">
                  {item.quantity} x {item.itemName}
                </span>
                <span className="font-medium text-muted">
                  {formatPrice(item.totalPrice)}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-border px-5 py-4">
            <span className="text-base font-semibold text-charcoal">
              {t("total")}
            </span>
            <span className="text-xl font-bold text-accent">
              {formatPrice(order.total)}
            </span>
          </div>
          <dl className="flex flex-col gap-2 border-t border-border px-5 py-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{t("order.typeLabel")}</dt>
              <dd className="font-medium text-charcoal">
                {t(`form.orderType.${order.orderType}`)}
              </dd>
            </div>
            {order.deliveryAddress && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">{t("order.addressLabel")}</dt>
                <dd className="text-right font-medium text-charcoal">
                  {order.deliveryAddress}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-muted">{t("order.paymentLabel")}</dt>
              <dd className="font-medium text-charcoal">
                {t(`form.payment.${order.paymentMethod}`)}
              </dd>
            </div>
          </dl>
          {order.notes && (
            <p className="border-t border-border px-5 py-4 text-sm text-muted">
              <span className="font-medium text-charcoal">
                {t("order.notes")}:
              </span>{" "}
              {order.notes}
            </p>
          )}
        </div>

        {supportNumber && (
          <Button
            variant="soft"
            href={buildWhatsAppHref(
              supportNumber,
              t("order.support.message", { orderNumber: order.orderNumber }),
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto sm:self-start"
          >
            <FaWhatsapp size={18} aria-hidden />
            {t("order.support.cta")}
          </Button>
        )}

        {order.status === "COMPLETED" ? (
          <OrderReviewForm orderId={order.id} />
        ) : (
          !isFinal && (
            <p className="text-sm text-muted">
              {t("order.review.afterCompleted")}
            </p>
          )
        )}

        <p className="text-xs text-muted">{t("order.keepLink")}</p>
      </div>
    </section>
  );
}
