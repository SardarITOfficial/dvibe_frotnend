"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiChevronDown, FiLogOut, FiMenu, FiUser, FiX } from "react-icons/fi";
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
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-6 lg:h-20 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Button
            type="button"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-ink transition-colors hover:bg-accent-soft lg:hidden"
            aria-label={isMenuOpen ? t("shell.closeMenu") : t("shell.openMenu")}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((previous) => !previous)}
          >
            {isMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </Button>

          <Link
            href="/partner/dashboard"
            className="flex shrink-0 items-center"
          >
            <Image
              src="/logo.svg"
              alt={t("shell.title")}
              width={200}
              height={60}
              priority
              className="h-10 w-auto lg:h-14"
            />
          </Link>

          <span className="hidden border-l border-border pl-4 text-sm font-semibold text-muted md:block">
            {t("shell.title")}
          </span>
        </div>

        <div className="relative shrink-0">
          <Button
            type="button"
            className="flex items-center gap-2 rounded-full border border-border bg-background p-1 pr-3 transition-colors hover:border-accent hover:bg-accent-soft"
            aria-label={t("shell.account")}
            aria-haspopup="menu"
            aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen((previous) => !previous)}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-background">
              <FiUser size={18} aria-hidden />
            </span>
            <FiChevronDown
              size={16}
              aria-hidden
              className={`text-muted transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`}
            />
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
                className="absolute right-0 z-50 mt-3 w-56 overflow-hidden rounded-2xl border border-border bg-background shadow-md"
              >
                <p className="border-b border-border px-4 py-3 text-xs font-medium uppercase tracking-wider text-subtle">
                  {t("shell.account")}
                </p>
                <div className="p-2">
                  <Button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-danger/10"
                    onClick={handleLogout}
                  >
                    <FiLogOut size={16} aria-hidden />
                    {t("shell.logout")}
                  </Button>
                </div>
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
          className={`${isMenuOpen ? "flex" : "hidden"} fixed bottom-0 left-0 top-16 z-30 w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto border-r border-border bg-background p-4 shadow-md lg:sticky lg:top-20 lg:bottom-auto lg:z-10 lg:flex lg:h-[calc(100vh-5rem)] lg:w-64 lg:max-w-none lg:shrink-0 lg:self-start lg:shadow-none`}
        >
          <nav className="flex flex-1 flex-col gap-6">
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