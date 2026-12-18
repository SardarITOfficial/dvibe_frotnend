import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import OrderTracking from "@/components/sections/OrderTracking";
import { buildMetadata } from "@/lib/i18n/metadata";

type OrderPageProps = Readonly<{
  params: Promise<{ locale: string; id: string }>;
}>;

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { locale, id } = await params;

  return {
    ...(await buildMetadata({ locale, path: `/orders/${id}` })),
    robots: { index: false, follow: false },
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <main className="min-h-screen bg-section-bg pt-28 lg:pt-44">
      <OrderTracking orderId={id} />
    </main>
  );
}