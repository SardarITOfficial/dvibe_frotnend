import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import AuthCard from "@/components/sections/AuthCard";
import SignupForm from "@/components/sections/SignupForm";
import { buildMetadata } from "@/lib/i18n/metadata";

type SignupPageProps = Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}>;

export async function generateMetadata({
  params,
}: SignupPageProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/signup" });
}

export default async function SignupPage({
  params,
  searchParams,
}: SignupPageProps) {
  const { locale } = await params;
  const { next } = await searchParams;
  setRequestLocale(locale);

  return (
    <main>
      <AuthCard mode="signup">
        <SignupForm next={next} />
      </AuthCard>
    </main>
  );
}