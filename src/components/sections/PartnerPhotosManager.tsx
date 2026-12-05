"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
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

export default function PartnerPhotosManager() {
  const t = useTranslations("PartnerRestaurant");
  const restaurant = useAsyncResource(getPartnerRestaurant);
  const photos = useAsyncResource(listPartnerPhotos);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || isBusy) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setMessage(t("photos.invalidType"));
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setMessage(t("photos.tooLarge"));
      return;
    }

    setIsBusy(true);
    setMessage("");

    try {
      const media = await uploadPartnerMedia(file);

      try {
        await addPartnerPhoto(media.id);
      } catch (error) {
        await deletePartnerMedia(media.id).catch(() => undefined);
        throw error;
      }

      photos.reload();
    } catch {
      setMessage(t("generic"));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSetCover(url: string) {
    if (isBusy) return;

    setIsBusy(true);
    setMessage("");

    try {
      restaurant.setData(await updatePartnerRestaurant({ coverImage: url }));
    } catch {
      setMessage(t("generic"));
    } finally {
      setIsBusy(false);
    }
  }

  async function handleRemove(photoId: string, mediaId: string, url: string) {
    if (isBusy) return;

    setIsBusy(true);
    setMessage("");

    try {
      if (restaurant.data?.coverImage === url) {
        restaurant.setData(await updatePartnerRestaurant({ coverImage: null }));
      }

      await removePartnerPhoto(photoId, mediaId);
      photos.reload();
    } catch {
      setMessage(t("generic"));
    } finally {
      setIsBusy(false);
    }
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink">{t("photos.title")}</h1>
          <p className="text-muted">{t("photos.description")}</p>
        </div>

        <label
          className={`inline-flex cursor-pointer items-center justify-center rounded-full bg-accent px-6 py-3 text-base font-semibold text-background transition-opacity hover:opacity-80 ${isBusy ? "pointer-events-none opacity-60" : ""}`}
        >
          {isBusy ? t("photos.uploading") : t("photos.upload")}
          <Input
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            className="sr-only"
            disabled={isBusy}
            onChange={handleUpload}
          />
        </label>
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {gallery.length === 0 ? (
        <p className="text-muted">{t("photos.empty")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {gallery.map((photo) => {
            const isCover = restaurant.data?.coverImage === photo.media.url;

            return (
              <li
                key={photo.id}
                className="flex flex-col overflow-hidden rounded-2xl bg-background shadow-md"
              >
                <div className="relative aspect-4/3">
                  <Image
                    src={photo.media.url}
                    alt={photo.media.fileName}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  {isCover ? (
                    <span className="text-xs font-semibold text-accent">
                      {t("photos.cover")}
                    </span>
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
                    disabled={isBusy}
                    className="cursor-pointer rounded-full bg-danger px-3 py-1 text-xs font-semibold text-background transition-opacity hover:opacity-80"
                    onClick={() =>
                      handleRemove(photo.id, photo.mediaId, photo.media.url)
                    }
                  >
                    {t("photos.remove")}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}