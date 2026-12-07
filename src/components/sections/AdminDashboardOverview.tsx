"use client";

import { useTranslations } from "next-intl";
import {
  FiCalendar,
  FiCheckCircle,
  FiCoffee,
  FiNavigation,
  FiSun,
  FiTruck,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";

import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { ADMIN_STATUS_CLASSES } from "@/constants/admin";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getAdminStats } from "@/lib/api/adminStats";

const ICON_SIZE = 22;

export default function AdminDashboardOverview() {
  const t = useTranslations("Admin");
  const { data, isLoading, hasError, reload } = useAsyncResource(getAdminStats);

  if (isLoading) return <p className="text-muted">{t("loading")}</p>;

  if (hasError || !data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("dashboard.stats.users")}
          value={data.users.total}
          icon={<FiUsers size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.partners")}
          value={data.users.partners}
          icon={<FiUserCheck size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.restaurants")}
          value={data.restaurants.total}
          icon={<FiCoffee size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.activeRestaurants")}
          value={data.restaurants.active}
          icon={<FiCheckCircle size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.taxiDrivers")}
          value={data.drivers.total}
          icon={<FiTruck size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.availableDrivers")}
          value={data.drivers.available}
          icon={<FiNavigation size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.sunsetSpots")}
          value={data.publishedSunsetSpots}
          icon={<FiSun size={ICON_SIZE} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.events")}
          value={data.publishedEvents}
          icon={<FiCalendar size={ICON_SIZE} aria-hidden />}
        />
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5 shadow-sm">
        <h2 className="font-semibold text-ink">
          {t("dashboard.todayEvents.title")}
        </h2>

        {data.todayEvents.length === 0 ? (
          <p className="text-sm text-muted">
            {t("dashboard.todayEvents.empty")}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {data.todayEvents.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {event.title}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {event.location} · {t(`categories.${event.category}`)}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-muted">
                    {event.endTime
                      ? `${event.startTime} – ${event.endTime}`
                      : event.startTime}
                  </span>
                  <span
                    className={`font-semibold ${ADMIN_STATUS_CLASSES[event.status]}`}
                  >
                    {t(`statuses.${event.status}`)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}