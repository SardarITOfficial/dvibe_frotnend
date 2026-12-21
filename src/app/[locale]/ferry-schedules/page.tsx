import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import FerrySchedules from "@/components/sections/FerrySchedules";
import { getFerrySailings } from "@/lib/api/ferry";

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Ferry.page" });

  return { title: t("title"), description: t("note") };
}

export default async function FerrySchedulesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sailings = await getFerrySailings().catch(() => []);

  return (
    <main className="flex min-h-screen flex-col">
      <FerrySchedules sailings={sailings} />
    </main>
  );
}