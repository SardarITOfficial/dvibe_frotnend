import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { FiShield } from "react-icons/fi";

import AuthShell from "@/components/layout/AuthShell";
import AdminLoginForm from "@/components/sections/AdminLoginForm";
import StaffLoginCard from "@/components/sections/StaffLoginCard";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  const t = useTranslations("Admin");

  return (
    <AuthShell showLanguageSwitcher={false} showFooter={false}>
      <StaffLoginCard
        badge={t("login.badge")}
        badgeIcon={<FiShield size={14} aria-hidden />}
        title={t("login.title")}
        description={t("login.description")}
        panelTitle={t("login.panelTitle")}
        panelDescription={t("login.panelDescription")}
      >
        <AdminLoginForm />
      </StaffLoginCard>
    </AuthShell>
  );
}