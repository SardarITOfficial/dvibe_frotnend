import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import SunsetSpotsHero from "@/components/sections/SunsetSpotsHero";
import SunsetSpotsSection from "@/components/sections/SunsetSpotsSection";
import { getSunsetSpots } from "@/lib/api/sunsetSpots";
import { buildMetadata } from "@/lib/i18n/metadata";

export const dynamic = "force-dynamic";

type SunsetSpotsPageProps = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export async function generateMetadata({
  params,
}: SunsetSpotsPageProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/sunset-spots" });
}

export default async function SunsetSpotsPage({
  params,
}: SunsetSpotsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const spots = await getSunsetSpots();

  return (
    <main className="min-h-screen">
      <SunsetSpotsHero />
      <SunsetSpotsSection spots={spots} />
    </main>
  );
}