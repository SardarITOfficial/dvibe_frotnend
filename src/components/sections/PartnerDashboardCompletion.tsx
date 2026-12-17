"use client";

import { useTranslations } from "next-intl";
import { FiCheckCircle, FiCircle } from "react-icons/fi";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerProfileCompletion } from "@/utils/partnerDashboard";

type PartnerDashboardCompletionProps = {
  completion: PartnerProfileCompletion;
};

export default function PartnerDashboardCompletion({
  completion,
}: PartnerDashboardCompletionProps) {
  const t = useTranslations("Partner");

  return (
    <PartnerPanel title={t("dashboard.completion.title")}>
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-3xl font-bold text-ink">{completion.percent}%</p>
          <p className="text-right text-sm text-muted">
            {t("dashboard.completion.description")}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label={t("dashboard.completion.title")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion.percent}
          className="h-2 overflow-hidden rounded-full bg-card"
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${completion.percent}%` }}
          />
        </div>
      </div>

      <ul className="flex flex-col gap-1">
        {completion.items.map(({ key, isDone, href }) => (
          <li
            key={key}
            className="flex items-center justify-between gap-3 rounded-xl px-3 py-2"
          >
            <span
              className={`flex items-center gap-2 text-sm ${
                isDone ? "text-muted" : "font-semibold text-ink"
              }`}
            >
              {isDone ? (
                <FiCheckCircle size={18} aria-hidden className="text-success" />
              ) : (
                <FiCircle size={18} aria-hidden className="text-subtle" />
              )}
              {t(`dashboard.completion.items.${key}`)}
            </span>
            {!isDone && (
              <Link
                href={href}
                className="text-sm font-semibold text-accent transition-opacity hover:opacity-80"
              >
                {t("dashboard.completion.add")}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </PartnerPanel>
  );
}