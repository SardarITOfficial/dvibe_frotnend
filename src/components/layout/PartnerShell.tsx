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
        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
          isActive
            ? "bg-brand text-background shadow-sm"
            : "text-background/80 hover:bg-background/10 hover:text-background"
        }`}
      >
        <Icon size={20} aria-hidden />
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
    <div className="min-h-screen bg-section-bg lg:flex">
      {isMenuOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-30 bg-background_deep/60 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-navy p-5 text-background transition-transform lg:sticky lg:top-0 lg:z-10 lg:h-screen lg:w-64 lg:max-w-none lg:shrink-0 lg:translate-x-0 ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          href="/partner/dashboard"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center"
        >
          <Image
            src="/logo_light.png"
            alt={t("shell.title")}
            width={160}
            height={56}
            priority
            className="h-12 w-auto"
          />
        </Link>

        <p className="rounded-xl bg-accent px-4 py-3 text-center text-sm font-semibold text-background">
          {t("shell.title")}
        </p>

        <nav className="flex flex-1 flex-col gap-1">
          {renderLink(PARTNER_DASHBOARD_ITEM)}
          {PARTNER_MODULES.flatMap((partnerModule) =>
            partnerModule.navItems,
          ).map(renderLink)}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 overflow-hidden bg-navy px-4 sm:px-6 lg:static lg:h-28 lg:px-8">
          <Image
            src="/heroImage.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-r from-navy/80 via-navy/40 to-transparent"
          />

          <div className="relative flex min-w-0 items-center gap-2 sm:gap-4">
            <Button
              type="button"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy/70 text-background transition-colors hover:bg-navy lg:hidden"
              aria-label={
                isMenuOpen ? t("shell.closeMenu") : t("shell.openMenu")
              }
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((previous) => !previous)}
            >
              {isMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </Button>

            <Link
              href="/partner/dashboard"
              className="flex shrink-0 items-center lg:hidden"
            >
              <Image
                src="/logo_light.png"
                alt={t("shell.title")}
                width={120}
                height={40}
                className="h-9 w-auto"
              />
            </Link>
          </div>

          <div className="relative shrink-0">
            <Button
              type="button"
              className="flex items-center gap-2 rounded-full bg-navy/80 p-1 pr-3 text-background backdrop-blur-sm transition-colors hover:bg-navy"
              aria-label={t("shell.account")}
              aria-haspopup="menu"
              aria-expanded={isUserMenuOpen}
              onClick={() => setIsUserMenuOpen((previous) => !previous)}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-navy">
                <FiUser size={18} aria-hidden />
              </span>
              <FiChevronDown
                size={16}
                aria-hidden
                className={`transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`}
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

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}