import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import ReservationTracking from "@/components/sections/ReservationTracking";
import { buildMetadata } from "@/lib/i18n/metadata";

type ReservationPageProps = Readonly<{
  params: Promise<{ locale: string; id: string }>;
}>;

export async function generateMetadata({
  params,
}: ReservationPageProps): Promise<Metadata> {
  const { locale, id } = await params;

  return {
    ...(await buildMetadata({ locale, path: `/reservations/${id}` })),
    robots: { index: false, follow: false },
  };
}

export default async function ReservationPage({
  params,
}: ReservationPageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <main className="min-h-screen bg-section-bg pt-28 lg:pt-44">
      <ReservationTracking reservationId={id} />
    </main>
  );
}