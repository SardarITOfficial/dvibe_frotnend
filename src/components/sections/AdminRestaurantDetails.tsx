"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { FiImage } from "react-icons/fi";

import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getAdminRestaurant } from "@/lib/api/adminRestaurants";
import type { AdminRestaurantDetail } from "@/types/adminRestaurant";
import { isImageReference } from "@/utils/admin";
import AdminRestaurantForm from "@/components/sections/AdminRestaurantForm";
import type { AdminRestaurant } from "@/types/adminRestaurant";
const TABS = ["details", "photos", "menu"] as const;

export function Thumbnail({
  src,
  className,
}: {
  src: string | null | undefined;
  className: string;
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-accent-soft text-accent ${className}`}
    >
      {src && isImageReference(src) ? (
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      ) : (
        <FiImage size={20} aria-hidden />
      )}
    </div>
  );
}

export default function AdminRestaurantDetails({
  id,
  onUpdated,
}: {
  id: string;
  onUpdated: (restaurant: AdminRestaurant) => void;
}) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [data, setData] = useState<AdminRestaurantDetail | null>(null);
  const [hasError, setHasError] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>("details");
  const [isEditing, setIsEditing] = useState(false);
  useEffect(() => {
    let isActive = true;

    getAdminRestaurant(id)
      .then((restaurant) => isActive && setData(restaurant))
      .catch(() => isActive && setHasError(true));

    return () => {
      isActive = false;
    };
  }, [id]);

  if (hasError) return <p className="text-danger">{t("loadFailed")}</p>;
  if (!data) return <p className="text-muted">{t("loading")}</p>;
  if (isEditing) {
    return (
      <AdminRestaurantForm
        restaurant={data}
        onCancel={() => setIsEditing(false)}
        onSaved={(restaurant) => {
          setData({ ...data, ...restaurant });
          setIsEditing(false);
          onUpdated(restaurant);
        }}
      />
    );
  }
  const details = [
    ["owner", `${data.owner.name} (${data.owner.email})`],
    ["address", data.address],
    ["phone", data.phone],
    ["whatsapp", data.whatsappNumber],
    ["email", data.email],
    [
      "hours",
      Object.entries(data.openingHours ?? {})
        .map(([day, hours]) => `${day}: ${hours}`)
        .join(", "),
    ],
    ["about", data.description],
  ];
  const categories = data.menuCategories.filter(
    ({ items }) => items.length > 0,
  );

  return (
    <div className="flex flex-col gap-5">
      <Thumbnail
        src={data.coverImage}
        className="h-40 w-full rounded-2xl sm:h-56"
      />

      <div className="flex flex-wrap items-center gap-3">
        <Thumbnail src={data.logo} className="size-16 rounded-2xl" />
        <p className="flex-1 text-lg font-bold text-ink">{data.name}</p>
        <StatusBadge
          label={t(`restaurants.statuses.${data.status}`)}
          tone={data.status === "OPEN" ? "success" : "warning"}
        />
        <Button
          type="button"
          variant="soft"
          size="sm"
          onClick={() => setIsEditing(true)}
        >
          {t("edit")}
        </Button>
      </div>

      <div className="flex gap-2 border-b border-border pb-3">
        {TABS.map((name) => (
          <Button
            key={name}
            type="button"
            size="sm"
            variant={tab === name ? "accent" : "soft"}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {t(`restaurants.tabs.${name}`)}
          </Button>
        ))}
      </div>

      {tab === "details" && (
        <dl className="grid gap-3 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-card p-4">
              <dt className="text-xs uppercase tracking-wider text-subtle">
                {t(`restaurants.details.${label}`)}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-ink">
                {value || "—"}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {tab === "photos" &&
        (data.photos.length === 0 ? (
          <p className="text-center text-muted">{t("restaurants.noPhotos")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data.photos.map(({ id: photoId, media }) => (
              <Thumbnail
                key={photoId}
                src={media.url}
                className="aspect-video rounded-xl"
              />
            ))}
          </div>
        ))}

      {tab === "menu" &&
        (categories.length === 0 ? (
          <p className="text-center text-muted">{t("restaurants.noMenu")}</p>
        ) : (
          categories.map((category) => (
            <section key={category.id} className="flex flex-col gap-3">
              <h3 className="font-bold text-accent">{category.name}</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {category.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex gap-3 rounded-xl border border-border p-3"
                  >
                    <Thumbnail
                      src={item.image ?? item.media[0]?.url}
                      className="size-20 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{item.name}</p>
                      {item.description && (
                        <p className="line-clamp-2 text-xs text-muted">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-1 text-sm font-semibold text-accent">
                        {Number(item.price).toLocaleString(locale)} CVE
                      </p>
                      {!item.isAvailable && (
                        <p className="text-xs text-danger">
                          {t("restaurants.unavailable")}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))
        ))}
    </div>
  );
}
