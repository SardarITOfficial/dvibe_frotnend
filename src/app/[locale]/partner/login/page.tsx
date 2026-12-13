import { useTranslations } from "next-intl";

import AuthShell from "@/components/layout/AuthShell";
import PartnerLoginForm from "@/components/sections/PartnerLoginForm";

export default function PartnerLoginPage() {
  const t = useTranslations("Partner");

  return (
    <AuthShell>
      <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-border bg-background p-6 shadow-md sm:p-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold text-ink">{t("login.title")}</h1>
          <p className="text-muted">{t("login.description")}</p>
        </div>
        <PartnerLoginForm />
      </div>
    </AuthShell>
  );
}