import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FiArrowLeft } from "react-icons/fi";

import RestaurantReservation from "@/components/sections/RestaurantReservation";
import { getRestaurant, getRestaurantMenu } from "@/lib/api/restaurants";
import { buildMetadata } from "@/lib/i18n/metadata";
import { Link } from "@/lib/i18n/navigation";

type RestaurantReservationPageProps = Readonly<{
  params: Promise<{ locale: string; id: string }>;
}>;

export async function generateMetadata({
  params,
}: RestaurantReservationPageProps): Promise<Metadata> {
  const { locale, id } = await params;

  return buildMetadata({ locale, path: `/restaurants/${id}/reservation` });
}

export default async function RestaurantReservationPage({
  params,
}: RestaurantReservationPageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const [restaurant, menu, t] = await Promise.all([
    getRestaurant(id),
    getRestaurantMenu(id),
    getTranslations("Reservation"),
  ]);

  if (!restaurant || !menu || !restaurant.services.includes("reservation")) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-section-bg py-10 font-hero">
      <div className="container mx-auto flex max-w-3xl flex-col gap-6 px-4">
        <Link
          href={`/restaurants/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent"
        >
          <FiArrowLeft size={16} aria-hidden />
          {t("back", { restaurant: restaurant.name })}
        </Link>

        <header className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            {t("eyebrow")}
          </p>
          <h1 className="text-2xl font-bold text-charcoal sm:text-3xl">
            {t("title", { restaurant: restaurant.name })}
          </h1>
          <p className="text-base text-muted">{t("description")}</p>
        </header>

        <div className="rounded-2xl border border-border bg-background p-5 shadow-md sm:p-6">
          <RestaurantReservation
            restaurantName={restaurant.name}
            whatsapp={menu.whatsapp}
          />
        </div>
      </div>
    </main>
  );
}