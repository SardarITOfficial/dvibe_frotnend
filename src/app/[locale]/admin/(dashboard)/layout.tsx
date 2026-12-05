import type { Metadata } from "next";
import type { ReactNode } from "react";

import AdminShell from "@/components/layout/AdminShell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}