"use client";

import { useTranslations } from "next-intl";
import {
  FiCheckCircle,
  FiClipboard,
  FiGrid,
  FiImage,
  FiList,
} from "react-icons/fi";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import PartnerDashboardCompletion from "@/components/sections/PartnerDashboardCompletion";
import PartnerDashboardInsights from "@/components/sections/PartnerDashboardInsights";
import PartnerDashboardRecommendations from "@/components/sections/PartnerDashboardRecommendations";
import PartnerDashboardToday from "@/components/sections/PartnerDashboardToday";
import { BarChart } from "@/components/ui/BarChart";
import { Button } from "@/components/ui/Button";
import { DonutChart } from "@/components/ui/DonutChart";
import { StatCard } from "@/components/ui/StatCard";
import { PARTNER_MODULES } from "@/constants/partnerModules";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getPartnerMenu } from "@/lib/api/partnerMenu";
import {
  getPartnerRestaurant,
  listPartnerPhotos,
} from "@/lib/api/partnerRestaurant";
import { Link } from "@/lib/i18n/navigation";
import {
  getPartnerMenuStats,
  getPartnerRecommendations,
  getProfileCompletion,
} from "@/utils/partnerDashboard";
import PartnerDashboardQuickActions from "@/components/sections/PartnerDashboardQuickActions";
export default function PartnerDashboardOverview() {
  const t = useTranslations("Partner");
  const restaurant = useAsyncResource(getPartnerRestaurant);
  const menu = useAsyncResource(getPartnerMenu);
  const photos = useAsyncResource(listPartnerPhotos);

  function reloadAll() {
    restaurant.reload();
    menu.reload();
    photos.reload();
  }

  if (restaurant.isLoading || menu.isLoading || photos.isLoading) {
    return <p className="text-muted">{t("dashboard.loading")}</p>;
  }

  if (restaurant.hasError || menu.hasError || photos.hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("dashboard.loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reloadAll}>
          {t("dashboard.retry")}
        </Button>
      </div>
    );
  }

  if (!restaurant.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-muted">{t("dashboard.needProfile")}</p>
        <Link
          href="/partner/restaurant/profile"
          className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-background shadow-sm transition-opacity hover:opacity-80"
        >
          {t("dashboard.goToProfile")}
        </Link>
      </div>
    );
  }

  const categories = menu.data ?? [];
  const stats = getPartnerMenuStats(categories);
  const completion = getProfileCompletion(
    restaurant.data,
    photos.data?.length ?? 0,
    stats.totalItems,
  );
  const recommendations = getPartnerRecommendations(categories);
  const isOpen = restaurant.data.status === "OPEN";

  return (
    <div className="flex flex-col gap-8">
      <PartnerPageHeader
        icon={FiGrid}
        title={restaurant.data.name}
        description={restaurant.data.address}
        action={
          <span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${
              isOpen ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
            }`}
          >
            <span
              aria-hidden
              className={`size-2 rounded-full ${isOpen ? "bg-success" : "bg-danger"}`}
            />
            {t("dashboard.restaurantStatus.label")}:{" "}
            {t(`dashboard.restaurantStatus.${restaurant.data.status}`)}
          </span>
        }
      />

      <PartnerDashboardToday />
      <PartnerDashboardQuickActions
        stats={stats}
        photoCount={photos.data?.length ?? 0}
        completionPercent={completion.percent}
      />
      <PartnerDashboardInsights />

      <div className="grid gap-4 lg:grid-cols-2">
        <PartnerDashboardCompletion completion={completion} />
        <PartnerDashboardRecommendations recommendations={recommendations} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("dashboard.stats.menuItems")}
          value={stats.totalItems}
          icon={<FiClipboard size={22} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.availableItems")}
          value={stats.availableItems}
          icon={<FiCheckCircle size={22} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.categories")}
          value={stats.totalCategories}
          icon={<FiList size={22} aria-hidden />}
        />
        <StatCard
          label={t("dashboard.stats.photos")}
          value={photos.data?.length ?? 0}
          icon={<FiImage size={22} aria-hidden />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PartnerPanel title={t("dashboard.charts.itemsPerCategory")}>
          {stats.itemsPerCategory.length === 0 ? (
            <p className="text-sm text-muted">{t("dashboard.charts.noData")}</p>
          ) : (
            <BarChart
              data={stats.itemsPerCategory.map(({ id, name, count }) => ({
                id,
                label: name,
                value: count,
              }))}
            />
          )}
        </PartnerPanel>

        <PartnerPanel title={t("dashboard.charts.availability")}>
          {stats.totalItems === 0 ? (
            <p className="text-sm text-muted">{t("dashboard.charts.noData")}</p>
          ) : (
            <DonutChart
              centerValue={String(stats.totalItems)}
              centerLabel={t("dashboard.charts.total")}
              segments={[
                {
                  label: t("dashboard.charts.available"),
                  value: stats.availableItems,
                  tone: "success",
                },
                {
                  label: t("dashboard.charts.unavailable"),
                  value: stats.unavailableItems,
                  tone: "warning",
                },
              ]}
            />
          )}
        </PartnerPanel>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium uppercase tracking-wider text-subtle">
          {t("dashboard.quickActions")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {PARTNER_MODULES.flatMap(
            (partnerModule) => partnerModule.navItems,
          ).map(({ key, href, icon: Icon }) => (
            <Link
              key={key}
              href={href}
              className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 font-semibold text-ink shadow-sm transition-all hover:border-accent hover:shadow-md"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon size={18} aria-hidden />
              </span>
              {t(`nav.${key}`)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
