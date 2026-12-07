"use client";

import type { ReactNode } from "react";

import { usePathname } from "@/lib/i18n/navigation";

type AppChromeProps = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

export default function AppChrome({
  header,
  footer,
  children,
}: AppChromeProps) {
  const pathname = usePathname();

  if (pathname.startsWith("/partner") || pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      {children}
      {footer}
    </>
  );
}