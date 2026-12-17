"use client";

import { useFormatter, useTranslations } from "next-intl";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { listRecentPartnerOrders } from "@/lib/api/partnerOrders";
import { Link } from "@/lib/i18n/navigation";
import {
  getBookingStatusTone,
  getRecentOrders,
  getRevenueChangePercent,
  getWeeklyInsights,
  toAmount,
} from "@/utils/partnerDashboard";

const RECENT_ORDERS_LIMIT = 5;

async function loadWeeklyOrders() {
  const orders = await listRecentPartnerOrders();

  return {
    insights: getWeeklyInsights(orders),
    recentOrders: getRecentOrders(orders, RECENT_ORDERS_LIMIT),
  };
}

function InsightMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold text-ink">{value}</p>
    </div>
  );
}

export default function PartnerDashboardInsights() {
  const t = useTranslations("Partner");
  const format = useFormatter();
  const { data, isLoading, hasError, reload } =
    useAsyncResource(loadWeeklyOrders);
  const title = t("dashboard.insights.title");

  if (isLoading) {
    return (
      <PartnerPanel title={title}>
        <p className="text-muted">{t("dashboard.loading")}</p>
      </PartnerPanel>
    );
  }

  if (hasError || !data) {
    return (
      <PartnerPanel title={title}>
        <div className="flex flex-col items-start gap-3">
          <p className="text-danger">{t("dashboard.loadFailed")}</p>
          <Button type="button" variant="soft" size="sm" onClick={reload}>
            {t("dashboard.retry")}
          </Button>
        </div>
      </PartnerPanel>
    );
  }

  const { insights, recentOrders } = data;
  const change = getRevenueChangePercent(
    insights.revenue,
    insights.previousRevenue,
  );
  const formatMoney = (value: number) =>
    format.number(value, {
      style: "currency",
      currency: "CVE",
      maximumFractionDigits: 0,
    });

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <PartnerPanel
        title={title}
        action={
          <span className="text-sm text-muted">
            {t("dashboard.insights.period")}
          </span>
        }
      >
        {insights.orderCount === 0 ? (
          <p className="text-sm text-muted">{t("dashboard.insights.noSales")}</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <InsightMetric
                label={t("dashboard.insights.revenue")}
                value={formatMoney(insights.revenue)}
              />
              <InsightMetric
                label={t("dashboard.insights.orders")}
                value={String(insights.orderCount)}
              />
              <InsightMetric
                label={t("dashboard.insights.averageOrder")}
                value={formatMoney(insights.averageOrder)}
              />
            </div>

            {change === null ? (
              <p className="text-sm text-muted">
                {t("dashboard.insights.noComparison")}
              </p>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted">
                <StatusBadge
                  label={`${change > 0 ? "+" : ""}${change}%`}
                  tone={change >= 0 ? "success" : "danger"}
                />
                {t("dashboard.insights.comparison")}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium uppercase tracking-wider text-subtle">
                {t("dashboard.insights.topItems")}
              </h3>
              <ul className="flex flex-col gap-2">
                {insights.topItems.map(({ name, quantity }) => (
                  <li
                    key={name}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="truncate text-ink">{name}</span>
                    <span className="shrink-0 font-semibold text-muted">
                      ×{quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </PartnerPanel>

      <PartnerPanel
        title={t("dashboard.insights.recentOrders")}
        action={
          <Link
            href="/partner/restaurant/orders"
            className="text-sm font-semibold text-accent transition-opacity hover:opacity-80"
          >
            {t("dashboard.viewAll")}
          </Link>
        }
      >
        {recentOrders.length === 0 ? (
          <p className="text-sm text-muted">
            {t("dashboard.insights.noRecentOrders")}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-card p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {order.orderNumber}
                  </p>
                  <p className="text-sm text-muted">
                    {format.dateTime(new Date(order.createdAt), {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="font-semibold text-ink">
                    {formatMoney(toAmount(order.total))}
                  </p>
                  <StatusBadge
                    label={t(`status.${order.status}`)}
                    tone={getBookingStatusTone(order.status)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </PartnerPanel>
    </div>
  );
}