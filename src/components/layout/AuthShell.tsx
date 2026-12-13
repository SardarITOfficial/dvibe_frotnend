import type { ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiArrowLeft } from "react-icons/fi";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { Link } from "@/lib/i18n/navigation";

type AuthShellProps = {
  children: ReactNode;
  showLanguageSwitcher?: boolean;
};

export default function AuthShell({
  children,
  showLanguageSwitcher = true,
}: AuthShellProps) {
  const t = useTranslations("Auth");
  const tFooter = useTranslations("Footer");

  return (
    <div className="flex min-h-screen flex-col bg-section-bg">
      <header className="flex h-16 items-center justify-between gap-3 bg-navy px-4 sm:px-6 lg:h-20 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo_light.png"
            alt={tFooter("logoAlt")}
            width={160}
            height={56}
            priority
            className="h-10 w-auto lg:h-12"
          />
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="hidden items-center gap-2 text-sm font-semibold text-background/80 transition-colors hover:text-background sm:inline-flex"
          >
            <FiArrowLeft size={16} aria-hidden />
            {t("backToHome")}
          </Link>
          {showLanguageSwitcher && <LanguageSwitcher />}
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        {children}
      </main>

      <footer className="bg-navy px-4 py-5 text-center text-sm text-background/70 sm:px-6 lg:px-8">
        <p>{tFooter("copyright", { year: new Date().getFullYear() })}</p>
      </footer>
    </div>
  );
}