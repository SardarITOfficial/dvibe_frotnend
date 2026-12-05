"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";

type PartnerForbiddenProps = {
  onLogout: () => void;
};

export default function PartnerForbidden({ onLogout }: PartnerForbiddenProps) {
  const t = useTranslations("Partner");

  return (
    <main className="flex min-h-screen items-center justify-center bg-section-bg p-4">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-background p-8 text-center shadow-md">
        <p className="text-5xl font-bold text-accent">403</p>
        <h1 className="text-2xl font-bold text-ink">{t("forbidden.title")}</h1>
        <p className="text-muted">{t("forbidden.description")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-base font-semibold text-background transition-opacity hover:opacity-80"
          >
            {t("forbidden.home")}
          </Link>
          <Button type="button" variant="soft" size="md" onClick={onLogout}>
            {t("shell.logout")}
          </Button>
        </div>
      </div>
    </main>
  );
}