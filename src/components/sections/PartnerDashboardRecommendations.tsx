"use client";

import { useTranslations } from "next-intl";
import { FiAlertCircle, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerRecommendation } from "@/utils/partnerDashboard";

type PartnerDashboardRecommendationsProps = {
  recommendations: PartnerRecommendation[];
};

export default function PartnerDashboardRecommendations({
  recommendations,
}: PartnerDashboardRecommendationsProps) {
  const t = useTranslations("Partner");

  return (
    <PartnerPanel title={t("dashboard.recommendations.title")}>
      {recommendations.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted">
          <FiCheckCircle size={18} aria-hidden className="text-success" />
          {t("dashboard.recommendations.allGood")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {recommendations.map(({ key, count, href }) => (
            <li key={key}>
              <Link
                href={href}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm text-ink transition-colors hover:border-accent"
              >
                <span className="flex items-center gap-2">
                  <FiAlertCircle
                    size={18}
                    aria-hidden
                    className="shrink-0 text-warning"
                  />
                  {t(`dashboard.recommendations.${key}`, { count })}
                </span>
                <span className="flex shrink-0 items-center gap-1 font-semibold text-accent">
                  {t("dashboard.recommendations.review")}
                  <FiArrowRight size={16} aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PartnerPanel>
  );
}