"use client";

import { useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa";
import { FiHelpCircle } from "react-icons/fi";

import { buildWhatsAppHref } from "@/utils/whatsapp";

export default function PartnerHelpCard() {
  const t = useTranslations("Partner");
  const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP;

  if (!supportPhone) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-background/10 p-4 text-background">
      <div className="flex items-center gap-3">
        <FiHelpCircle size={24} aria-hidden className="shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">{t("shell.helpTitle")}</p>
          <p className="text-xs text-background/70">
            {t("shell.helpDescription")}
          </p>
        </div>
      </div>
      <a
        href={buildWhatsAppHref(supportPhone, t("shell.helpMessage"))}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-80"
      >
        <FaWhatsapp size={18} aria-hidden />
        {t("shell.helpAction")}
      </a>
    </div>
  );
}