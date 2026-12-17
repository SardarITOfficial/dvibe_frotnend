"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiHome } from "react-icons/fi";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerRestaurantForm from "@/components/sections/PartnerRestaurantForm";
import { Button } from "@/components/ui/Button";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "@/components/ui/Toaster";
import {
  getPartnerRestaurant,
  updatePartnerRestaurantStatus,
} from "@/lib/api/partnerRestaurant";

export default function PartnerRestaurantProfile() {
  const t = useTranslations("PartnerRestaurant");
  const { data, setData, isLoading, hasError, reload } =
    useAsyncResource(getPartnerRestaurant);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  async function handleStatusToggle() {
    if (!data || isUpdating) return;

    setIsUpdating(true);

    try {
      setData(
        await updatePartnerRestaurantStatus(
          data.status === "OPEN" ? "CLOSED" : "OPEN",
        ),
      );
      toast.success(t("status.updated"));
    } catch {
      toast.error(t("generic"));
    } finally {
      setIsUpdating(false);
      setIsConfirming(false);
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
        <ConfirmModal
          isOpen={isConfirming}
          title={t(
            data.status === "OPEN" ? "status.makeClosed" : "status.makeOpen",
          )}
          message={t(
            data.status === "OPEN"
              ? "status.confirmClose"
              : "status.confirmOpen",
          )}
          confirmLabel={t("confirm")}
          cancelLabel={t("cancel")}
          isBusy={isUpdating}
          onConfirm={handleStatusToggle}
          onClose={() => setIsConfirming(false)}
        />
      )}

      <PartnerRestaurantForm restaurant={data} onSaved={setData} />
    </div>
  );
}
