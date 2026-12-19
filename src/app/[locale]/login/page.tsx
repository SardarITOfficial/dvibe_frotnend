import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import AuthCard from "@/components/sections/AuthCard";
import LoginForm from "@/components/sections/LoginForm";
import { buildMetadata } from "@/lib/i18n/metadata";

type LoginPageProps = Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}>;

export async function generateMetadata({
  params,
}: LoginPageProps): Promise<Metadata> {
  const { locale } = await params;

  return buildMetadata({ locale, path: "/login" });
}

export default async function LoginPage({
  params,
  searchParams,
}: LoginPageProps) {
  const { locale } = await params;
  const { next } = await searchParams;
  setRequestLocale(locale);

  return (
    <main>
      <AuthCard mode="login">
        <LoginForm next={next} />
      </AuthCard>
    </main>
  );
}