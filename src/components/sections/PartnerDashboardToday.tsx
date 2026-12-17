"use client";

import { useFormatter, useTranslations } from "next-intl";
import { FiClock, FiShoppingBag } from "react-icons/fi";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getPartnerEvents } from "@/lib/api/partnerEvents";
import { countPartnerOrders } from "@/lib/api/partnerOrders";
import {
  countPartnerReservations,
  listPartnerReservations,
} from "@/lib/api/partnerReservations";
import { Link } from "@/lib/i18n/navigation";
import { getCapeVerdeDateKey } from "@/utils/hours";
import {
  getBookingStatusTone,
  getUpcomingEvents,
  toDateKey,
} from "@/utils/partnerDashboard";

const RESERVATIONS_LIMIT = 5;
const EVENTS_LIMIT = 3;

const fetchPendingOrders = () => countPartnerOrders("PENDING");
const fetchPendingReservations = () => countPartnerReservations("PENDING");

async function loadTodayReservations() {
  const result = await listPartnerReservations({
    date: getCapeVerdeDateKey(),
    page: 1,
    limit: 50,
  });

  return [...(result?.reservations ?? [])]
    .sort((a, b) => a.reservationTime.localeCompare(b.reservationTime))
    .slice(0, RESERVATIONS_LIMIT);
}

async function loadUpcomingEvents() {
  const events = await getPartnerEvents();

  return getUpcomingEvents(events ?? [], getCapeVerdeDateKey(), EVENTS_LIMIT);
}

export default function PartnerDashboardToday() {
  const t = useTranslations("Partner");
  const format = useFormatter();
  const pendingOrders = useAsyncResource(fetchPendingOrders);
  const pendingReservations = useAsyncResource(fetchPendingReservations);
  const reservations = useAsyncResource(loadTodayReservations);
  const events = useAsyncResource(loadUpcomingEvents);
  const resources = [pendingOrders, pendingReservations, reservations, events];
  const title = t("dashboard.today.title");

  if (resources.some((resource) => resource.isLoading)) {
    return (
      <PartnerPanel title={title}>
        <p className="text-muted">{t("dashboard.loading")}</p>
      </PartnerPanel>
    );
  }

  if (resources.some((resource) => resource.hasError)) {
    return (
      <PartnerPanel title={title}>
        <div className="flex flex-col items-start gap-3">
          <p className="text-danger">{t("dashboard.loadFailed")}</p>
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => resources.forEach((resource) => resource.reload())}
          >
            {t("dashboard.retry")}
          </Button>
        </div>
      </PartnerPanel>
    );
  }

  const todayReservations = reservations.data ?? [];
  const upcomingEvents = events.data ?? [];

  return (
    <PartnerPanel title={title}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/partner/restaurant/orders"
          className="block rounded-2xl transition-shadow hover:shadow-md"
        >
          <StatCard
            label={t("dashboard.today.pendingOrders")}
            value={pendingOrders.data ?? 0}
            icon={<FiShoppingBag size={22} aria-hidden />}
          />
        </Link>
        <Link
          href="/partner/restaurant/reservations"
          className="block rounded-2xl transition-shadow hover:shadow-md"
        >
          <StatCard
            label={t("dashboard.today.pendingReservations")}
            value={pendingReservations.data ?? 0}
            icon={<FiClock size={22} aria-hidden />}
          />
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase tracking-wider text-subtle">
            {t("dashboard.today.reservations")}
          </h3>
          {todayReservations.length === 0 ? (
            <p className="text-sm text-muted">
              {t("dashboard.today.noReservations")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {todayReservations.map((reservation) => (
                <li
                  key={reservation.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-card p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      {reservation.reservationTime.slice(0, 5)} ·{" "}
                      {reservation.customerName}
                    </p>
                    <p className="text-sm text-muted">
                      {t("dashboard.today.guests", {
                        count: reservation.guestCount,
                      })}
                    </p>
                  </div>
                  <StatusBadge
                    label={t(`status.${reservation.status}`)}
                    tone={getBookingStatusTone(reservation.status)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium uppercase tracking-wider text-subtle">
            {t("dashboard.today.events")}
          </h3>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-muted">{t("dashboard.today.noEvents")}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {upcomingEvents.map((event) => (
                <li key={event.id} className="rounded-xl bg-card p-3">
                  <p className="truncate font-semibold text-ink">
                    {event.title}
                  </p>
                  <p className="text-sm text-muted">
                    {format.dateTime(
                      new Date(`${toDateKey(event.eventDate)}T00:00:00Z`),
                      { day: "numeric", month: "short", timeZone: "UTC" },
                    )}{" "}
                    · {event.startTime.slice(0, 5)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PartnerPanel>
  );
}