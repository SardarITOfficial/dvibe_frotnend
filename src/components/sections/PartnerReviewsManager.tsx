"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiRefreshCw, FiStar } from "react-icons/fi";

import PartnerFilterChips from "@/components/common/PartnerFilterChips";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPager from "@/components/common/PartnerPager";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  REVIEWS_PAGE_SIZE,
  REVIEW_ACTION_IDS,
  REVIEW_STATUS_IDS,
  REVIEW_STATUS_TONES,
} from "@/constants/partnerReviews";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import {
  listPartnerReviews,
  updatePartnerReviewStatus,
} from "@/lib/api/partnerReviews";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerReview, PartnerReviewStatus } from "@/types";

type StatusFilter = PartnerReviewStatus | "";
type ModerationStatus = Extract<PartnerReviewStatus, "APPROVED" | "HIDDEN">;

const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";
const MAX_RATING = 5;

export default function PartnerReviewsManager() {
  const t = useTranslations("Partner");
  const locale = useLocale();
  const [status, setStatus] = useState<StatusFilter>("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const { data, isLoading, hasError } = useKeyedResource(
    `${status}|${page}|${reloadToken}`,
    () =>
      listPartnerReviews({
        status: status || undefined,
        page,
        limit: REVIEWS_PAGE_SIZE,
      }),
  );

  const filterOptions: { value: StatusFilter; label: string }[] = [
    { value: "", label: t("list.all") },
    ...REVIEW_STATUS_IDS.map((value) => ({
      value,
      label: t(`reviews.status.${value}`),
    })),
  ];

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
      new Date(value),
    );

  function reload() {
    setReloadToken((previous) => previous + 1);
  }

  function handleFilter(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  async function handleModerate(review: PartnerReview, next: ModerationStatus) {
    if (busyId) return;

    setBusyId(review.id);
    setMessage("");

    try {
      await updatePartnerReviewStatus(review.id, next);
      reload();
    } catch {
      setMessage(t("list.generic"));
    } finally {
      setBusyId(null);
    }
  }

  if (isLoading && !data) {
    return <p className="text-muted">{t("dashboard.loading")}</p>;
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("dashboard.loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          {t("dashboard.retry")}
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-muted">{t("dashboard.needProfile")}</p>
        <Link
          href="/partner/restaurant/profile"
          className="inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-xs text-background transition-opacity hover:opacity-80"
        >
          {t("dashboard.goToProfile")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiStar}
        title={t("reviews.title")}
        description={t("reviews.description")}
        action={
          <Button type="button" variant="soft" size="sm" onClick={reload}>
            <FiRefreshCw size={14} aria-hidden />
            {t("list.refresh")}
          </Button>
        }
      />

      <PartnerPanel
        title={`${t("reviews.title")} (${data.pagination.total})`}
        action={
          <PartnerFilterChips
            options={filterOptions}
            value={status}
            onChange={handleFilter}
          />
        }
      >
        {message && (
          <p role="alert" className="text-sm font-medium text-danger">
            {message}
          </p>
        )}

        {data.reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("reviews.empty")}
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <table className="block w-full text-left md:table md:border-collapse">
              <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                <tr>
                  <th className={HEAD_CELL_CLASSES}>{t("list.customer")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("reviews.rating")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("reviews.comment")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("list.status")}</th>
                  <th className={`${HEAD_CELL_CLASSES} text-right`}>
                    {t("list.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {data.reviews.map((review) => (
                  <tr
                    key={review.id}
                    className="flex flex-wrap items-start gap-3 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                  >
                    <td className="min-w-0 flex-1 md:table-cell md:px-5 md:py-4">
                      <p className="truncate font-semibold text-ink">
                        {review.customerName}
                      </p>
                      <p className="text-sm text-muted">
                        {formatDate(review.createdAt)}
                      </p>
                    </td>
                    <td className="md:table-cell md:px-5 md:py-4">
                      <span
                        className="whitespace-nowrap text-accent"
                        role="img"
                        aria-label={`${review.rating} / ${MAX_RATING}`}
                      >
                        {"★".repeat(review.rating)}
                        {"☆".repeat(MAX_RATING - review.rating)}
                      </span>
                    </td>
                    <td className="w-full text-sm text-ink md:table-cell md:w-auto md:max-w-sm md:px-5 md:py-4">
                      {review.comment ?? (
                        <span className="text-muted">
                          {t("reviews.noComment")}
                        </span>
                      )}
                    </td>
                    <td className="md:table-cell md:px-5 md:py-4">
                      <StatusBadge
                        label={t(`reviews.status.${review.status}`)}
                        tone={REVIEW_STATUS_TONES[review.status]}
                      />
                    </td>
                    <td className="w-full md:table-cell md:w-auto md:px-5 md:py-4">
                      <div className="flex flex-wrap gap-2 md:justify-end">
                        {REVIEW_ACTION_IDS.filter(
                          (action) => action !== review.status,
                        ).map((action) => (
                          <Button
                            key={action}
                            type="button"
                            variant={action === "APPROVED" ? "accent" : "soft"}
                            size="sm"
                            disabled={busyId === review.id}
                            onClick={() =>
                              handleModerate(review, action as ModerationStatus)
                            }
                          >
                            {t(`reviews.actions.${action}`)}
                          </Button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <PartnerPager
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onChange={setPage}
        />
      </PartnerPanel>
    </div>
  );
}