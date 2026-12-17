"use client";

import { useTranslations } from "next-intl";
import { FiArrowRight } from "react-icons/fi";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import { PARTNER_MODULES } from "@/constants/partnerModules";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { countPartnerOrders } from "@/lib/api/partnerOrders";
import { countPartnerReservations } from "@/lib/api/partnerReservations";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerMenuStats } from "@/utils/partnerDashboard";

type PartnerDashboardQuickActionsProps = {
  stats: PartnerMenuStats;
  photoCount: number;
  completionPercent: number;
};

type Badge = { label: string; tone: StatusTone };

const fetchPendingOrders = () => countPartnerOrders("PENDING");
const fetchPendingReservations = () => countPartnerReservations("PENDING");

export default function PartnerDashboardQuickActions({
  stats,
  photoCount,
  completionPercent,
}: PartnerDashboardQuickActionsProps) {
  const t = useTranslations("Partner");
  const pendingOrders = useAsyncResource(fetchPendingOrders);
  const pendingReservations = useAsyncResource(fetchPendingReservations);

  function getPendingBadge(count: number | null): Badge | null {
    return count
      ? {
          label: t("dashboard.actions.badges.pending", { count }),
          tone: "warning",
        }
      : null;
  }

  function getBadge(key: string): Badge | null {
    switch (key) {
      case "orders":
        return getPendingBadge(pendingOrders.data);
      case "reservations":
        return getPendingBadge(pendingReservations.data);
      case "profile":
        return {
          label: t("dashboard.actions.badges.complete", {
            percent: completionPercent,
          }),
          tone: completionPercent === 100 ? "success" : "info",
        };
      case "photos":
        return { label: String(photoCount), tone: "neutral" };
      case "menu":
        return { label: String(stats.totalItems), tone: "neutral" };
      case "categories":
        return { label: String(stats.totalCategories), tone: "neutral" };
      default:
        return null;
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium uppercase tracking-wider text-subtle">
        {t("dashboard.quickActions")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PARTNER_MODULES.flatMap((partnerModule) => partnerModule.navItems).map(
          ({ key, href, icon: Icon }) => {
            const badge = getBadge(key);

            return (
              <Link
                key={key}
                href={href}
                className="group flex flex-col gap-4 rounded-2xl border border-border bg-background p-5 shadow-sm transition-all hover:border-accent hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Icon size={22} aria-hidden />
                  </span>
                  {badge && <StatusBadge label={badge.label} tone={badge.tone} />}
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-ink">
                    {t(`nav.${key}`)}
                  </h3>
                  <p className="text-sm text-muted">
                    {t(`dashboard.actions.descriptions.${key}`)}
                  </p>
                </div>
                <span className="mt-auto flex items-center gap-1 text-sm font-semibold text-accent">
                  {t("dashboard.actions.open")}
                  <FiArrowRight
                    size={16}
                    aria-hidden
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          },
        )}
      </div>
    </section>
  );
}