"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  FiAward,
  FiFileText,
  FiRefreshCw,
  FiShoppingBag,
  FiTrendingUp,
} from "react-icons/fi";

import PartnerFilterChips from "@/components/common/PartnerFilterChips";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import { getPartnerSalesSummary } from "@/lib/api/partnerOrders";
import { Link } from "@/lib/i18n/navigation";
import type { SalesPeriod } from "@/types";

const PERIODS: SalesPeriod[] = ["today", "week", "month", "year"];

export default function PartnerInvoicingOverview() {
  const t = useTranslations("Partner");
  const locale = useLocale();
  const [period, setPeriod] = useState<SalesPeriod>("today");
  const [reloadToken, setReloadToken] = useState(0);

  const { data, isLoading, hasError } = useKeyedResource(
    `${period}|${reloadToken}`,
    () => getPartnerSalesSummary(period),
  );

  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "CVE",
  });
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  if (isLoading && !data) {
    return <p className="text-muted">{t("dashboard.loading")}</p>;
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("dashboard.loadFailed")}</p>
        <Button
          type="button"
          variant="soft"
          size="sm"
          onClick={() => setReloadToken((previous) => previous + 1)}
        >
          {t("dashboard.retry")}
        </Button>
      </div>
    );
  }

  const sales = data?.sales ?? [];

  return (
    <div className="flex w-full flex-col gap-6">
      {!data && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted">{t("dashboard.needProfile")}</p>
          <Link
            href="/partner/restaurant/profile"
            className="inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-xs text-background transition-opacity hover:opacity-80"
          >
            {t("dashboard.goToProfile")}
          </Link>
        </div>
      )}

      <PartnerPageHeader
        icon={FiFileText}
        title={t("invoicing.title")}
        description={t("invoicing.description")}
        action={
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => setReloadToken((previous) => previous + 1)}
          >
            <FiRefreshCw size={14} aria-hidden />
            {t("list.refresh")}
          </Button>
        }
      />

      <PartnerFilterChips
        options={PERIODS.map((value) => ({
          value,
          label: t(`invoicing.periods.${value}`),
        }))}
        value={period}
        onChange={setPeriod}
      />

      <div className="rounded-2xl bg-navy p-6 text-background shadow-md sm:p-8">
        <p className="text-sm font-medium text-background/70">
          {t("invoicing.revenue")} · {t(`invoicing.periods.${period}`)}
        </p>
        <p className="mt-2 text-4xl font-bold sm:text-5xl">
          {money.format(Number(data?.revenue ?? 0))}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label={t("invoicing.orders")}
          value={data?.orderCount ?? 0}
          icon={<FiShoppingBag size={22} aria-hidden />}
        />
        <StatCard
          label={t("invoicing.average")}
          value={money.format(Number(data?.average ?? 0))}
          icon={<FiTrendingUp size={22} aria-hidden />}
        />
        <StatCard
          label={t("invoicing.largest")}
          value={money.format(Number(data?.largest ?? 0))}
          icon={<FiAward size={22} aria-hidden />}
        />
      </div>

      <PartnerPanel title={t("invoicing.latest")}>
        {sales.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("invoicing.empty")}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-card text-xs uppercase tracking-wider text-subtle">
                <tr>
                  {["order", "placed", "completed"].map((key) => (
                    <th key={key} className="px-5 py-3 font-medium">
                      {t(`invoicing.${key}`)}
                    </th>
                  ))}
                  <th className="px-5 py-3 text-right font-medium">
                    {t("invoicing.amount")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-card">
                    <td className="px-5 py-4 font-semibold text-ink">
                      {sale.orderNumber}
                    </td>
                    <td className="px-5 py-4 text-muted">
                      {date.format(new Date(sale.createdAt))}
                    </td>
                    <td className="px-5 py-4 text-muted">
                      {date.format(new Date(sale.completedAt))}
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-ink">
                      {money.format(Number(sale.total))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PartnerPanel>
    </div>
  );
}