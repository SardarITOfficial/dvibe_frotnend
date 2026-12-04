import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import RestaurantsListing from "@/components/sections/RestaurantsListing";
import { AREA_IDS } from "@/constants/locations";
import { getRestaurants, searchRestaurants } from "@/lib/api/restaurants";
import { buildMetadata } from "@/lib/i18n/metadata";
import type { RestaurantSearchParams } from "@/types";
import { filterByCity, parseCity } from "@/utils/location";
import { parsePage } from "@/utils/pagination";
import { parseRestaurantFilters } from "@/utils/restaurant";

type RestaurantsPageProps = Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<RestaurantSearchParams>;
}>;

export async function generateMetadata({
  params,
}: RestaurantsPageProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/restaurants" });
}

export default async function RestaurantsPage({
  params,
  searchParams,
}: RestaurantsPageProps) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);

  const city = parseCity(query.city);
  const filters = parseRestaurantFilters(query, AREA_IDS);
  const [allRestaurants, allResults] = await Promise.all([
    getRestaurants(),
    searchRestaurants(filters),
  ]);
  const restaurants = filterByCity(allRestaurants, city);
  const results = filterByCity(allResults, city);

  return (
    <main className="min-h-screen">
      <RestaurantsListing
        city={city}
        filters={filters}
        areas={AREA_IDS}
        restaurants={restaurants}
        results={results}
        page={parsePage(query.page)}
      />
    </main>
  );
}