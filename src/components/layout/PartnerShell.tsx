"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiChevronDown, FiLogOut, FiMenu, FiUser, FiX } from "react-icons/fi";
import PartnerForbidden from "@/components/sections/PartnerForbidden";
import { Button } from "@/components/ui/Button";
import PartnerOrdersBadge from "@/components/layout/PartnerOrdersBadge";
import {
  PARTNER_DASHBOARD_ITEM,
  PARTNER_SIDEBAR_ITEMS,
} from "@/constants/partnerModules";
import {
  getPartnerIdentity,
  getPartnerSession,
  partnerLogout,
  PROFILE_UPDATED_EVENT,
} from "@/lib/api/partnerAuth";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import type {
  PartnerIdentity,
  PartnerNavItem,
  PartnerSidebarItem,
} from "@/types";
import PartnerHelpCard from "@/components/layout/PartnerHelpCard";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import PartnerShellSkeleton from "@/components/layout/PartnerShellSkeleton";
type PartnerShellProps = { children: ReactNode };

type NavLinkState = "active" | "open" | "idle";

const NAV_LINK_STATE_CLASSES: Record<NavLinkState, string> = {
  active: "bg-accent text-background shadow-sm",
  open: "bg-background/10 text-background",
  idle: "text-background/80 hover:bg-background/10 hover:text-background",
};

export default function PartnerShell({ children }: PartnerShellProps) {
  const t = useTranslations("Partner");
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"loading" | "ready" | "forbidden">(
    "loading",
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [identity, setIdentity] = useState<PartnerIdentity | null>(null);

  useEffect(() => {
    if (status !== "ready") return;

    const load = () => {
      getPartnerIdentity()
        .then(setIdentity)
        .catch(() => undefined);
    };

    load();
    window.addEventListener(PROFILE_UPDATED_EVENT, load);
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, load);
  }, [status]);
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

  function isItemActive({ href }: PartnerNavItem) {
    return href === PARTNER_DASHBOARD_ITEM.href
      ? pathname === href
      : pathname.startsWith(href);
  }

  function renderLink(
    { key, href, icon: Icon }: PartnerNavItem,
    state: NavLinkState,
    isChild = false,
  ) {
    return (
      <Link
        key={key}
        href={href}
        onClick={() => setIsMenuOpen(false)}
        className={`flex items-center gap-3 rounded-xl text-sm transition-colors ${
          isChild ? "py-2 pl-12 pr-4 font-medium" : "px-4 py-3 font-semibold"
        } ${NAV_LINK_STATE_CLASSES[state]}`}
      >
        {!isChild && <Icon size={20} aria-hidden />}
        {t(`nav.${key}`)}
        {key === "orders" && <PartnerOrdersBadge />}
      </Link>
    );
  }

  function renderComingSoon({ key, icon: Icon }: PartnerSidebarItem) {
    return (
      <span
        key={key}
        aria-disabled="true"
        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-background/40"
      >
        <Icon size={20} aria-hidden />
        {t(`nav.${key}`)}
        <span className="ml-auto rounded-full bg-background/10 px-2 py-0.5 text-xs font-medium text-background/60">
          {t("shell.soon")}
        </span>
      </span>
    );
  }

  function renderSidebarItem(item: PartnerSidebarItem) {
    if (item.isComingSoon) return renderComingSoon(item);

    const children = item.children ?? [];

    if (children.length === 0) {
      return renderLink(item, isItemActive(item) ? "active" : "idle");
    }

    const isGroupActive = children.some(isItemActive);
    const isOpen = openGroups[item.key] ?? isGroupActive;
    const Icon = item.icon;

    return (
      <div key={item.key} className="flex flex-col gap-1">
        <Button
          type="button"
          aria-expanded={isOpen}
          onClick={() =>
            setOpenGroups((current) => ({ ...current, [item.key]: !isOpen }))
          }
          className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
            isOpen ? "bg-teal text-background" : NAV_LINK_STATE_CLASSES.idle
          }`}
        >
          <Icon size={20} aria-hidden />
          {t(`nav.${item.key}`)}
          <FiChevronDown
            size={16}
            aria-hidden
            className={`ml-auto transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </Button>
        {isOpen &&
          children.map((child) =>
            renderLink(child, isItemActive(child) ? "active" : "idle", true),
          )}
      </div>
    );
  }

  if (status === "forbidden") {
    return <PartnerForbidden onLogout={handleLogout} />;
  }

  if (status !== "ready") {
    return <PartnerShellSkeleton label={t("shell.loading")} />;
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

        <p className="rounded-xl bg-teal px-4 py-3 text-center text-sm font-semibold text-background">
          {t("shell.title")}
        </p>

        <nav className="flex flex-1 flex-col gap-1">
          {PARTNER_SIDEBAR_ITEMS.map(renderSidebarItem)}
        </nav>
        <PartnerHelpCard />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 bg-navy px-4 sm:px-6 lg:relative lg:h-28 lg:px-8">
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

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher compact />
            <div className="relative shrink-0">
              <Button
                type="button"
                className="flex items-center gap-2 rounded-full bg-navy/80 p-1 text-background backdrop-blur-sm transition-colors hover:bg-navy sm:pr-3"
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
                  className={`hidden transition-transform sm:block ${isUserMenuOpen ? "rotate-180" : ""}`}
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
                    <div className="border-b border-border px-4 py-3">
                      <p className="truncate text-sm font-semibold text-ink">
                        {identity?.name ?? t("shell.account")}
                      </p>
                      {identity && (
                        <p className="text-xs font-medium text-accent">
                          {t.has(`shell.roles.${identity.role}`)
                            ? t(`shell.roles.${identity.role}`)
                            : identity.role}
                        </p>
                      )}
                      {identity?.restaurantName && (
                        <p className="truncate text-xs text-subtle">
                          {identity.restaurantName}
                        </p>
                      )}
                    </div>
                    <div className="p-2">
                      <Link
                        href="/partner/account"
                        role="menuitem"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-accent-soft"
                      >
                        <FiUser size={16} aria-hidden />
                        {t("userProfile.title")}
                      </Link>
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
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
