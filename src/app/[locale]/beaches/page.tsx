import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import BeachesHero from "@/components/sections/BeachesHero";
import BeachesSection from "@/components/sections/BeachesSection";
import { buildMetadata } from "@/lib/i18n/metadata";
import { getBeaches } from "@/lib/api/beaches";
type BeachesPageProps = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export async function generateMetadata({
  params,
}: BeachesPageProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/beaches" });
}

export default async function BeachesPage({ params }: BeachesPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const beaches = await getBeaches().catch(() => []);

  return (
    <main className="min-h-screen">
      <BeachesHero />
      <BeachesSection beaches={beaches} />
    </main>
  );
}
