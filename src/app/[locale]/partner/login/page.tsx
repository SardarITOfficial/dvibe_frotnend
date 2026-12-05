import { useTranslations } from "next-intl";

import PartnerLoginForm from "@/components/sections/PartnerLoginForm";

export default function PartnerLoginPage() {
  const t = useTranslations("Partner");

  return (
    <main className="flex min-h-screen items-center justify-center bg-section-bg p-4">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl bg-background p-6 shadow-md sm:p-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-accent">{t("login.title")}</h1>
          <p className="text-muted">{t("login.description")}</p>
        </div>
        <PartnerLoginForm />
      </div>
    </main>
  );
}