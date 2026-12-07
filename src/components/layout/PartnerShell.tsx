"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiLogOut, FiMenu, FiUser, FiX } from "react-icons/fi";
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
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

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
    setIsUserMenuOpen(false);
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
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
          isActive
            ? "bg-accent text-background shadow-sm"
            : "text-ink hover:bg-accent-soft"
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
    <div className="flex min-h-screen flex-col bg-section-bg">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            className="p-2 text-ink lg:hidden"
            aria-label={isMenuOpen ? t("shell.closeMenu") : t("shell.openMenu")}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((previous) => !previous)}
          >
            {isMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </Button>

          <Link href="/partner/dashboard" className="flex items-center gap-3">
            <Image
              src="/logo.svg"
              alt={t("shell.title")}
              width={112}
              height={32}
              priority
              className="h-8 w-auto"
            />
            <span className="hidden text-sm font-semibold text-muted sm:inline">
              {t("shell.title")}
            </span>
          </Link>
        </div>

        <div className="relative">
          <Button
            type="button"
            className="size-10 rounded-full bg-accent-soft text-accent transition-opacity hover:opacity-80"
            aria-label={t("shell.account")}
            aria-haspopup="menu"
            aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen((previous) => !previous)}
          >
            <FiUser size={18} />
          </Button>

          {isUserMenuOpen && (
            <>
              <div
                aria-hidden
                className="fixed inset-0 z-40"
                onClick={() => setIsUserMenuOpen(false)}
              />
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-border bg-background p-2 shadow-md"
              >
                <Button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-card"
                  onClick={handleLogout}
                >
                  <FiLogOut size={16} aria-hidden />
                  {t("shell.logout")}
                </Button>
              </div>
            </>
          )}
        </div>
      </header>

      <div className="flex flex-1">
        {isMenuOpen && (
          <div
            aria-hidden
            className="fixed inset-0 z-20 bg-background_deep/60 lg:hidden"
            onClick={() => setIsMenuOpen(false)}
          />
        )}

        <aside
          className={`${isMenuOpen ? "flex" : "hidden"} fixed bottom-0 left-0 top-16 z-30 w-64 flex-col gap-6 border-r border-border bg-background p-4 lg:sticky lg:bottom-auto lg:flex lg:h-[calc(100vh-4rem)] lg:shrink-0`}
        >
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
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}