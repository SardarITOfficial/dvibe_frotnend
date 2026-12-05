import type { ReactNode } from "react";

import PartnerShell from "@/components/layout/PartnerShell";

export default function PartnerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <PartnerShell>{children}</PartnerShell>;
}