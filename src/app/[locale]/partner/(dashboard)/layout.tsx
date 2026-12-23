import type { ReactNode } from "react";

import PartnerShell from "@/components/layout/PartnerShell";
import { Toaster } from "@/components/ui/Toaster";

export default function PartnerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <PartnerShell>{children}</PartnerShell>
      <Toaster />
    </>
  );
}