import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import VibeEventsSection from "@/components/sections/VibeEventsSection";
import VibeHero from "@/components/sections/VibeHero";
import { getVibeEvents } from "@/lib/api/events";
import { buildMetadata } from "@/lib/i18n/metadata";
import { parseCity } from "@/utils/location";
import {
  getVibeToday,
  parseVibeFilter,
  parseVibeTimeFilter,
} from "@/utils/vibe";

type VibePageProps = Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string | string[];
    when?: string | string[];
    city?: string | string[];
  }>;
}>;

export async function generateMetadata({
  params,
}: VibePageProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/vibe" });
}

export default async function VibePage({
  params,
  searchParams,
}: VibePageProps) {
  const { locale } = await params;
  const { category, when, city } = await searchParams;
  setRequestLocale(locale);

  const events = await getVibeEvents();

  return (
    <main className="flex min-h-screen flex-col">
      <VibeHero />
      <VibeEventsSection
        allEvents={events}
        category={parseVibeFilter(category)}
        time={parseVibeTimeFilter(when)}
        today={getVibeToday()}
        city={parseCity(city)}
      />
    </main>
  );
}
