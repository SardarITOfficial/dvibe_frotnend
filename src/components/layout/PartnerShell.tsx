"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { FiLogOut, FiMenu, FiX } from "react-icons/fi";
import PartnerForbidden from "@/components/sections/PartnerForbidden";
import { Button } from "@/components/ui/Button";
import {
  PARTNER_DASHBOARD_ITEM,
  PARTNER_MODULES,
} from "@/constants/partnerModules";
import { getPartnerSession, partnerLogout } from "@/lib/api/partnerAuth";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import type { PartnerNavItem } from "@/types";

type PartnerShellProps = { children: ReactNode };

export default function PartnerShell({ children }: PartnerShellProps) {
  const t = useTranslations("Partner");
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"loading" | "ready" | "forbidden">(
    "loading",
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    let isActive = true;

    getPartnerSession().then((session) => {
      if (!isActive) return;

      if (session === "unauthenticated") router.replace("/partner/login");
      else setStatus(session === "forbidden" ? "forbidden" : "ready");
    });

    return () => {
      isActive = false;
    };
  }, [router]);

  async function handleLogout() {
    await partnerLogout().catch(() => undefined);
    router.replace("/partner/login");
  }

  function renderLink({ key, href, icon: Icon }: PartnerNavItem) {
    const isActive =
      href === PARTNER_DASHBOARD_ITEM.href
        ? pathname === href
        : pathname.startsWith(href);

    return (
      <Link
        key={key}
        href={href}
        onClick={() => setIsMenuOpen(false)}
        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
          isActive ? "bg-accent-soft text-accent" : "text-ink hover:bg-card"
        }`}
      >
        <Icon size={18} aria-hidden />
        {t(`nav.${key}`)}
      </Link>
    );
  }

  if (status === "forbidden") {
    return <PartnerForbidden onLogout={handleLogout} />;
  }

  if (status !== "ready") {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted">
        {t("shell.loading")}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-section-bg">
      {isMenuOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-30 bg-background_deep/60 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <aside
        className={`${isMenuOpen ? "flex" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 flex-col gap-6 border-r border-border bg-background p-5 lg:static lg:flex`}
      >
        <p className="text-lg font-bold text-accent">{t("shell.title")}</p>

        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto">
          {renderLink(PARTNER_DASHBOARD_ITEM)}

          {PARTNER_MODULES.map((partnerModule) => (
            <div key={partnerModule.id} className="flex flex-col gap-1">
              <p className="px-3 text-xs font-medium uppercase tracking-wider text-subtle">
                {t(`modules.${partnerModule.id}`)}
              </p>
              {partnerModule.navItems.map(renderLink)}
            </div>
          ))}
        </nav>

        <Button type="button" variant="soft" size="sm" onClick={handleLogout}>
          <FiLogOut size={16} aria-hidden />
          {t("shell.logout")}
        </Button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-background px-4 py-3 lg:hidden">
          <p className="font-bold text-accent">{t("shell.title")}</p>
          <Button
            type="button"
            className="p-2 text-ink"
            aria-label={isMenuOpen ? t("shell.closeMenu") : t("shell.openMenu")}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((previous) => !previous)}
          >
            {isMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </Button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}