"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";

import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { getPartnerRestaurant } from "@/lib/api/partnerRestaurant";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerRestaurantStatus } from "@/types";

const FALLBACK_COVER = "/heroImage.jpg";

const STATUS_TONES: Record<PartnerRestaurantStatus, StatusTone> = {
  OPEN: "success",
  CLOSED: "danger",
  INACTIVE: "neutral",
};

export default function PartnerBanner() {
  const t = useTranslations("Partner");
  const { data: restaurant } = useAsyncResource(getPartnerRestaurant);

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <Image
          src={restaurant?.coverImage ?? FALLBACK_COVER}
          alt=""
          fill
          sizes="100vw"
          priority
          unoptimized={Boolean(restaurant?.coverImage)}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-navy/80 via-navy/40 to-transparent" />
      </div>

      <div className="relative hidden min-w-0 flex-1 sm:block">
        {restaurant && (
          <div className="flex min-w-0 flex-col gap-1 text-background">
            <div className="flex min-w-0 items-center gap-3">
              <p className="truncate text-lg font-bold lg:text-2xl">
                {restaurant.name}
              </p>
              <StatusBadge
                label={t(`dashboard.restaurantStatus.${restaurant.status}`)}
                tone={STATUS_TONES[restaurant.status]}
              />
            </div>
            <p className="hidden items-center gap-1.5 truncate text-sm text-background/90 lg:flex">
              <FiMapPin size={14} aria-hidden className="shrink-0" />
              <span className="truncate">{restaurant.address}</span>
            </p>
          </div>
        )}
      </div>

      {restaurant && (
        <Link
          href={`/restaurants/${restaurant.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="relative hidden shrink-0 items-center gap-2 rounded-full bg-background px-4 py-2 text-sm font-semibold text-navy transition-opacity hover:opacity-80 md:inline-flex"
        >
          {t("shell.viewOnDvibe")}
          <FiArrowUpRight size={16} aria-hidden />
        </Link>
      )}
    </>
  );
}