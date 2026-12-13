import { useTranslations } from "next-intl";
import { FiCoffee } from "react-icons/fi";

import AuthShell from "@/components/layout/AuthShell";
import PartnerLoginForm from "@/components/sections/PartnerLoginForm";
import StaffLoginCard from "@/components/sections/StaffLoginCard";

export default function PartnerLoginPage() {
  const t = useTranslations("Partner");

  return (
    <AuthShell showFooter={false}>
      <StaffLoginCard
        badge={t("login.badge")}
        badgeIcon={<FiCoffee size={14} aria-hidden />}
        title={t("login.title")}
        description={t("login.description")}
        panelTitle={t("login.panelTitle")}
        panelDescription={t("login.panelDescription")}
      >
        <PartnerLoginForm />
      </StaffLoginCard>
    </AuthShell>
  );
}