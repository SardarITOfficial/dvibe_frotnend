"use client";

import { useEffect, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa";

import { Button } from "@/components/ui/Button";
import {
  RESERVATION_FINAL_STATUSES,
  RESERVATION_POLL_INTERVAL_MS,
  RESERVATION_STATUS_TONE_CLASSES,
} from "@/constants/reservation";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import { getReservation } from "@/lib/api/reservations";
import { getRestaurantMenu } from "@/lib/api/restaurants";
import { buildWhatsAppHref } from "@/utils/whatsapp";

type ReservationTrackingProps = { reservationId: string };

type ReservationContactProps = {
  restaurantId: string;
  message: string;
  label: string;
};

function ReservationContact({
  restaurantId,
  message,
  label,
}: ReservationContactProps) {
  const { data: menu } = useKeyedResource(`menu|${restaurantId}`, () =>
    getRestaurantMenu(restaurantId),
  );

  if (!menu?.whatsapp) return null;

  return (
    <Button
      variant="soft"
      href={buildWhatsAppHref(menu.whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full sm:w-auto sm:self-start"
    >
      <FaWhatsapp size={18} aria-hidden />
      {label}
    </Button>
  );
}

export default function ReservationTracking({
  reservationId,
}: ReservationTrackingProps) {
  const t = useTranslations("Reservation");
  const format = useFormatter();
  const [reloadToken, setReloadToken] = useState(0);

  const { data: reservation, hasError } = useKeyedResource(
    `${reservationId}|${reloadToken}`,
    () => getReservation(reservationId),
  );

  const isFinal = reservation
    ? RESERVATION_FINAL_STATUSES.includes(reservation.status)
    : false;

  useEffect(() => {
    if (isFinal) return;

    const id = setInterval(
      () => setReloadToken((previous) => previous + 1),
      RESERVATION_POLL_INTERVAL_MS,
    );

    return () => clearInterval(id);
  }, [isFinal]);

  if (!reservation) {
    return (
      <section className="pb-16 font-hero">
        <div className="container mx-auto px-4">
          <p
            role={hasError ? "alert" : "status"}
            className={hasError ? "text-danger" : "text-muted"}
          >
            {hasError ? t("tracking.loadFailed") : t("tracking.loading")}
          </p>
        </div>
      </section>
    );
  }

  const date = format.dateTime(
    new Date(`${reservation.reservationDate.slice(0, 10)}T00:00:00Z`),
    { dateStyle: "long", timeZone: "UTC" },
  );
  const time = reservation.reservationTime.slice(0, 5);

  const details = [
    ["date", date],
    ["time", time],
    ["guests", String(reservation.guestCount)],
    ["name", reservation.customerName],
    ["phone", reservation.customerPhone],
  ] as const;

  return (
    <section aria-labelledby="reservation-heading" className="pb-16 font-hero">
      <div className="container mx-auto flex max-w-3xl flex-col gap-6 px-4">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-sun">
            {t("tracking.eyebrow")}
          </p>
          <h1
            id="reservation-heading"
            className="text-3xl font-bold leading-[1.125] text-accent sm:text-4xl"
          >
            {t("tracking.title")}
          </h1>
          <p className="text-base text-muted">
            {t("tracking.subtitle", {
              date: format.dateTime(new Date(reservation.createdAt), {
                dateStyle: "medium",
                timeStyle: "short",
              }),
            })}
          </p>
          <span
            role="status"
            className={`inline-flex w-fit items-center rounded-full px-4 py-1.5 text-sm font-semibold ${RESERVATION_STATUS_TONE_CLASSES[reservation.status]}`}
          >
            {t(`tracking.status.${reservation.status}`)}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <h2 className="border-b border-border px-5 py-4 text-lg font-bold text-charcoal">
            {t("reservationTitle")}
          </h2>
          <dl className="flex flex-col gap-2 px-5 py-4 text-sm">
            {details.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4">
                <dt className="text-muted">{t(`fields.${key}`)}</dt>
                <dd className="text-right font-medium text-charcoal">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {reservation.specialRequest && (
            <p className="border-t border-border px-5 py-4 text-sm text-muted">
              <span className="font-medium text-charcoal">
                {t("fields.note")}:
              </span>{" "}
              {reservation.specialRequest}
            </p>
          )}
        </div>

        <ReservationContact
          restaurantId={reservation.restaurantId}
          label={t("tracking.contact.cta")}
          message={t("tracking.contact.message", { date, time })}
        />

        <p className="text-xs text-muted">{t("tracking.keepLink")}</p>
      </div>
    </section>
  );
}