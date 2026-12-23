import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import CategoriesSection from "@/components/sections/CategoriesSection";
import HeroSection from "@/components/sections/HeroSection";
import { buildMetadata } from "@/lib/i18n/metadata";
import FlavoursSection from "@/components/sections/FlavoursSection";
import RestaurantsSection from "@/components/sections/RestaurantsSection";
import VibeSection from "@/components/sections/VibeSection";
import IslandSection from "@/components/sections/IslandSection";
import TransportSection from "@/components/sections/TransportSection";
import FerrySection from "@/components/sections/FerrySection";
import CtaSection from "@/components/sections/CtaSection";
import WeekendInMindelo from "@/components/sections/WeekendInMindelo";
import { TODAY_EVENTS_LIMIT, WEEKEND_EVENTS_LIMIT } from "@/constants/vibe";
import { getConfirmedEvents } from "@/lib/api/events";
import { getVibeToday } from "@/utils/vibe";
import { RESTAURANT_HIGHLIGHTS_LIMIT } from "@/constants/restaurants";
import { getRestaurants } from "@/lib/api/restaurants";
type HomeProps = Readonly<{ params: Promise<{ locale: string }> }>;

export const revalidate = 300;

export async function generateMetadata({
  params,
}: HomeProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/" });
}

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const today = getVibeToday();
  
  const [todayEvents, weekendEvents, restaurants] = await Promise.all([
    getConfirmedEvents("mindelo", "today", today).catch(() => []),
    getConfirmedEvents("mindelo", "weekend", today).catch(() => []),
    getRestaurants().catch(() => []),
  ]);

  return (
    <main className="min-h-screen">
      <HeroSection todayEvents={todayEvents.slice(0, TODAY_EVENTS_LIMIT)} />
      <CategoriesSection />
      <WeekendInMindelo events={weekendEvents.slice(0, WEEKEND_EVENTS_LIMIT)} />
      <FlavoursSection />
      <RestaurantsSection
        restaurants={restaurants.slice(0, RESTAURANT_HIGHLIGHTS_LIMIT)}
      />
      <FerrySection />
      <VibeSection />
      <IslandSection />
      <TransportSection />

      <CtaSection />
    </main>
  );
}
