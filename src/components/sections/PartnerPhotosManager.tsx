"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiImage, FiUpload } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Link } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "@/constants/partnerMedia";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  addPartnerPhoto,
  deletePartnerMedia,
  getPartnerRestaurant,
  listPartnerPhotos,
  removePartnerPhoto,
  updatePartnerRestaurant,
  uploadPartnerMedia,
} from "@/lib/api/partnerRestaurant";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "@/components/ui/Toaster";
import type { PartnerPhoto } from "@/types";
export default function PartnerPhotosManager() {
  const t = useTranslations("PartnerRestaurant");
  const restaurant = useAsyncResource(getPartnerRestaurant);
  const photos = useAsyncResource(listPartnerPhotos);
  const [isBusy, setIsBusy] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<PartnerPhoto | null>(null);
  const [isRemovingLogo, setIsRemovingLogo] = useState(false);
  function pickImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || isBusy) return null;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error(t("photos.invalidType"));
      return null;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(t("photos.tooLarge"));
      return null;
    }

    return file;
  }

  async function runAction(action: () => Promise<void>, success: string) {
    if (isBusy) return;

    setIsBusy(true);

    try {
      await action();
      toast.success(success);
    } catch {
      toast.error(t("generic"));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = pickImage(event);
    if (!file) return;

    await runAction(async () => {
      const media = await uploadPartnerMedia(file);

      try {
        await addPartnerPhoto(media.id);
      } catch (error) {
        await deletePartnerMedia(media.id).catch(() => undefined);
        throw error;
      }

      photos.reload();
    }, t("photos.uploaded"));
  }

  async function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = pickImage(event);
    if (!file) return;

    await runAction(async () => {
      const media = await uploadPartnerMedia(file);

      try {
        restaurant.setData(await updatePartnerRestaurant({ logo: media.url }));
      } catch (error) {
        await deletePartnerMedia(media.id).catch(() => undefined);
        throw error;
      }
    }, t("photos.logoSaved"));
  }
  async function handleLogoRemove() {
    await runAction(async () => {
      restaurant.setData(await updatePartnerRestaurant({ logo: null }));
    }, t("photos.logoRemoved"));

    setIsRemovingLogo(false);
  }
  async function handleSetCover(url: string) {
    await runAction(async () => {
      restaurant.setData(await updatePartnerRestaurant({ coverImage: url }));
    }, t("photos.coverSaved"));
  }

  async function handleRemove({ id, mediaId, media }: PartnerPhoto) {
    await runAction(async () => {
      if (restaurant.data?.coverImage === media.url) {
        restaurant.setData(await updatePartnerRestaurant({ coverImage: null }));
      }

      await removePartnerPhoto(id, mediaId);
      photos.reload();
    }, t("photos.removed"));

    setPendingRemove(null);
  }

  if (restaurant.isLoading || photos.isLoading) {
    return <p className="text-muted">{t("loading")}</p>;
  }

  if (restaurant.hasError || photos.hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("loadFailed")}</p>
        <Button
          type="button"
          variant="soft"
          size="sm"
          onClick={() => {
            restaurant.reload();
            photos.reload();
          }}
        >
          {t("retry")}
        </Button>
      </div>
    );
  }

  if (!restaurant.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-muted">{t("photos.needProfile")}</p>
        <Link
          href="/partner/restaurant/profile"
          className="inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-xs text-background transition-opacity hover:opacity-80"
        >
          {t("photos.goToProfile")}
        </Link>
      </div>
    );
  }

  const gallery = photos.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PartnerPageHeader
        icon={FiImage}
        title={t("photos.title")}
        description={t("photos.description")}
        action={
          <label
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-base font-semibold text-background shadow-sm transition-opacity hover:opacity-80 ${isBusy ? "pointer-events-none opacity-60" : ""}`}
          >
            <FiUpload size={18} aria-hidden />
            {isBusy ? t("photos.uploading") : t("photos.upload")}
            <Input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="sr-only"
              disabled={isBusy}
              onChange={handleUpload}
            />
          </label>
        }
      />
      {restaurant.data.logo && (
        <Button
          type="button"
          variant="danger"
          size="sm"
          disabled={isBusy}
          onClick={() => setIsRemovingLogo(true)}
        >
          {t("photos.removeLogo")}
        </Button>
      )}
      <PartnerPanel title={t("photos.logo")}>
        <div className="flex items-center gap-4">
          {restaurant.data.logo && (
            <Image
              src={restaurant.data.logo}
              alt={t("photos.logo")}
              width={80}
              height={80}
              unoptimized
              className="size-20 rounded-full border border-border object-cover"
            />
          )}
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-ink ${isBusy ? "pointer-events-none opacity-60" : ""}`}
          >
            <FiUpload size={16} aria-hidden />
            {t("photos.uploadLogo")}
            <Input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="sr-only"
              disabled={isBusy}
              onChange={handleLogoUpload}
            />
          </label>
        </div>
      </PartnerPanel>
      <PartnerPanel title={`${t("photos.title")} (${gallery.length})`}>
        {gallery.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("photos.empty")}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {gallery.map((photo) => {
              const isCover = restaurant.data?.coverImage === photo.media.url;

              return (
                <li
                  key={photo.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-4/3">
                    <Image
                      src={photo.media.url}
                      alt={photo.media.fileName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    {isCover && (
                      <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-background shadow-sm">
                        {t("photos.cover")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    {isCover ? (
                      <span aria-hidden />
                    ) : (
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleSetCover(photo.media.url)}
                      >
                        {t("photos.setCover")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => setPendingRemove(photo)}
                    >
                      {t("photos.remove")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </PartnerPanel>
      <ConfirmModal
        isOpen={pendingRemove !== null}
        title={t("photos.remove")}
        message={t("photos.confirmRemove")}
        confirmLabel={t("photos.remove")}
        cancelLabel={t("cancel")}
        isBusy={isBusy}
        onConfirm={() => pendingRemove && handleRemove(pendingRemove)}
        onClose={() => setPendingRemove(null)}
      />
      <ConfirmModal
        isOpen={isRemovingLogo}
        title={t("photos.removeLogo")}
        message={t("photos.confirmRemoveLogo")}
        confirmLabel={t("photos.removeLogo")}
        cancelLabel={t("cancel")}
        isBusy={isBusy}
        onConfirm={handleLogoRemove}
        onClose={() => setIsRemovingLogo(false)}
      />
    </div>
  );
}
