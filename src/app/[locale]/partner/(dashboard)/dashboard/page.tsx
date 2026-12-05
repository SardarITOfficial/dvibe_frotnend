import { useTranslations } from "next-intl";

import { PARTNER_MODULES } from "@/constants/partnerModules";
import { Link } from "@/lib/i18n/navigation";

export default function PartnerDashboardPage() {
  const t = useTranslations("Partner");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-ink">{t("dashboard.title")}</h1>
        <p className="text-muted">{t("dashboard.description")}</p>
      </div>

      {PARTNER_MODULES.map((partnerModule) => (
        <section key={partnerModule.id} className="flex flex-col gap-3">
          <h2 className="text-sm font-medium uppercase tracking-wider text-subtle">
            {t(`modules.${partnerModule.id}`)}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {partnerModule.navItems.map(({ key, href, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 font-semibold text-ink transition-colors hover:border-accent"
              >
                <Icon size={20} className="text-accent" aria-hidden />
                {t(`nav.${key}`)}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}