"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiHome } from "react-icons/fi";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerRestaurantForm from "@/components/sections/PartnerRestaurantForm";
import { Button } from "@/components/ui/Button";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  getPartnerRestaurant,
  updatePartnerRestaurantStatus,
} from "@/lib/api/partnerRestaurant";

export default function PartnerRestaurantProfile() {
  const t = useTranslations("PartnerRestaurant");
  const { data, setData, isLoading, hasError, reload } =
    useAsyncResource(getPartnerRestaurant);
  const [isUpdating, setIsUpdating] = useState(false);
  const [hasStatusError, setHasStatusError] = useState(false);

  async function handleStatusToggle() {
    if (!data || isUpdating) return;

    setIsUpdating(true);
    setHasStatusError(false);

    try {
      setData(
        await updatePartnerRestaurantStatus(
          data.status === "OPEN" ? "CLOSED" : "OPEN",
        ),
      );
    } catch {
      setHasStatusError(true);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) return <p className="text-muted">{t("loading")}</p>;

  if (hasError) {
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
    <div className="flex w-full flex-col gap-8">
      <PartnerPageHeader
        icon={FiHome}
        title={data ? t("profile.title") : t("profile.createTitle")}
        description={
          data ? t("profile.description") : t("profile.createDescription")
        }
      />

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <span
              aria-hidden
              className={`size-2.5 rounded-full ${data.status === "OPEN" ? "bg-success" : "bg-danger"}`}
            />
            {t("status.label")}: {t(`status.${data.status}`)}
          </p>
          <Button
            type="button"
            variant="soft"
            size="sm"
            disabled={isUpdating}
            onClick={handleStatusToggle}
          >
            {data.status === "OPEN"
              ? t("status.makeClosed")
              : t("status.makeOpen")}
          </Button>
          {hasStatusError && (
            <p role="alert" className="w-full text-sm font-medium text-danger">
              {t("generic")}
            </p>
          )}
        </div>
      )}

      <PartnerRestaurantForm restaurant={data} onSaved={setData} />
    </div>
  );
}