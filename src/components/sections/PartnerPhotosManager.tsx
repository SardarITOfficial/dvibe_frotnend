"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiImage, FiUpload } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import PartnerPhotosSkeleton from "@/components/sections/PartnerPhotosSkeleton";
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

type PendingAction =
  | { type: "upload" | "logo"; file: File }
  | { type: "cover" | "remove"; photo: PartnerPhoto }
  | { type: "removeLogo" };

export default function PartnerPhotosManager() {
  const t = useTranslations("PartnerRestaurant");
  const restaurant = useAsyncResource(getPartnerRestaurant);
  const photos = useAsyncResource(listPartnerPhotos);
  const [isBusy, setIsBusy] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);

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

  function requestUpload(type: "upload" | "logo") {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const file = pickImage(event);
      if (file) setPending({ type, file });
    };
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
      setPending(null);
    }
  }

  async function handleUpload(file: File) {
    await runAction(async () => {
      const media = await uploadPartnerMedia(file);

      try {
        const photo = await addPartnerPhoto(media.id);
        photos.setData([...(photos.data ?? []), photo]);
      } catch (error) {
        await deletePartnerMedia(media.id).catch(() => undefined);
        throw error;
      }
    }, t("photos.uploaded"));
  }

  async function handleLogoUpload(file: File) {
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

      try {
        await removePartnerPhoto(id, mediaId);
      } catch (error) {
        photos.reload();
        throw error;
      }

      photos.setData((photos.data ?? []).filter((photo) => photo.id !== id));
    }, t("photos.removed"));
  }

  function handleConfirm() {
    if (!pending) return;

    switch (pending.type) {
      case "upload":
        return handleUpload(pending.file);
      case "logo":
        return handleLogoUpload(pending.file);
      case "cover":
        return handleSetCover(pending.photo.media.url);
      case "remove":
        return handleRemove(pending.photo);
      case "removeLogo":
        return handleLogoRemove();
    }
  }

  function getConfirmContent() {
    switch (pending?.type) {
      case "upload":
        return {
          title: t("photos.upload"),
          message: t("photos.confirmUpload", { name: pending.file.name }),
          label: t("confirm"),
        };
      case "logo":
        return {
          title: t("photos.uploadLogo"),
          message: t("photos.confirmLogo", { name: pending.file.name }),
          label: t("confirm"),
        };
      case "cover":
        return {
          title: t("photos.setCover"),
          message: t("photos.confirmCover"),
          label: t("confirm"),
        };
      case "remove":
        return {
          title: t("photos.remove"),
          message: t("photos.confirmRemove"),
          label: t("photos.remove"),
        };
      case "removeLogo":
        return {
          title: t("photos.removeLogo"),
          message: t("photos.confirmRemoveLogo"),
          label: t("photos.removeLogo"),
        };
      default:
        return { title: "", message: "", label: "" };
    }
  }

  if (restaurant.isLoading || photos.isLoading) {
    return <PartnerPhotosSkeleton label={t("loading")} />;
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
  const { logo } = restaurant.data;
  const isUploadingPhoto = isBusy && pending?.type === "upload";
  const isUpdatingLogo =
    isBusy && (pending?.type === "logo" || pending?.type === "removeLogo");
  const confirmContent = getConfirmContent();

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
            {isUploadingPhoto ? t("photos.uploading") : t("photos.upload")}
            <Input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="sr-only"
              disabled={isBusy}
              onChange={requestUpload("upload")}
            />
          </label>
        }
      />
      <PartnerPanel title={t("photos.logo")}>
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={`flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border text-muted ${isUpdatingLogo ? "animate-pulse" : ""}`}
          >
            {logo ? (
              <Image
                src={logo}
                alt={t("photos.logo")}
                width={80}
                height={80}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              <FiImage size={24} aria-hidden />
            )}
          </div>
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-ink ${isBusy ? "pointer-events-none opacity-60" : ""}`}
          >
            <FiUpload size={16} aria-hidden />
            {isUpdatingLogo ? t("photos.uploading") : t("photos.uploadLogo")}
            <Input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              className="sr-only"
              disabled={isBusy}
              onChange={requestUpload("logo")}
            />
          </label>
          {logo && (
            <div>
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={isBusy}
                onClick={() => setPending({ type: "removeLogo" })}
              >
                {t("photos.removeLogo")}
              </Button>
            </div>
          )}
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
                        onClick={() => setPending({ type: "cover", photo })}
                      >
                        {t("photos.setCover")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => setPending({ type: "remove", photo })}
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
        isOpen={pending !== null}
        title={confirmContent.title}
        message={confirmContent.message}
        confirmLabel={confirmContent.label}
        cancelLabel={t("cancel")}
        isBusy={isBusy}
        onConfirm={handleConfirm}
        onClose={() => {
          if (!isBusy) setPending(null);
        }}
      />
    </div>
  );
}