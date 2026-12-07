import { useTranslations } from "next-intl";

import AdminDashboardOverview from "@/components/sections/AdminDashboardOverview";
import { ADMIN_NAV_ITEMS } from "@/constants/admin";
import { Link } from "@/lib/i18n/navigation";

export default function AdminDashboardPage() {
  const t = useTranslations("Admin");

  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-ink">{t("dashboard.title")}</h1>
        <p className="text-muted">{t("dashboard.description")}</p>
      </div>

      <AdminDashboardOverview />

      <ul className="grid max-w-3xl gap-4 sm:grid-cols-2">
        {ADMIN_NAV_ITEMS.map(({ key, href, icon: Icon }) => (
          <li key={key}>
            <Link
              href={href}
              className="flex h-full flex-col gap-3 rounded-2xl bg-background p-5 shadow-md transition-opacity hover:opacity-80"
            >
              <Icon size={22} aria-hidden className="text-accent" />
              <span className="text-base font-semibold text-ink">
                {t(`nav.${key}`)}
              </span>
              <span className="text-sm text-muted">
                {t(`dashboard.${key}`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}