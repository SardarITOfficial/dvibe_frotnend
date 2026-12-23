"use client";

import { useTranslations } from "next-intl";
import { FiAlignLeft, FiGlobe } from "react-icons/fi";

import FormField from "@/components/common/FormField";
import { TRANSLATION_LOCALES } from "@/constants/partnerMenu";

type PartnerTranslationFieldsProps = {
  translations: Record<
    string,
    { name?: string; title?: string; description?: string }
  > | null;
  onChange: () => void;
  primaryField?: "name" | "title";
  primaryLabel?: string;
};

export default function PartnerTranslationFields({
  translations,
  onChange,
  primaryField = "name",
  primaryLabel,
}: PartnerTranslationFieldsProps) {
  const t = useTranslations("PartnerMenu");

  return (
    <details className="rounded-xl border border-border">
      <summary className="cursor-pointer p-4 text-sm font-medium text-charcoal">
        {t("fields.translations")}
      </summary>

      <div className="flex flex-col gap-4 px-4 pb-4">
        <p className="text-xs text-muted">{t("fields.translationsHint")}</p>

        <div className="grid gap-4 lg:grid-cols-2">
          {TRANSLATION_LOCALES.map((locale) => (
            <div
              key={locale}
              className="flex flex-col gap-3 rounded-xl border border-border p-4"
            >
              <p className="text-sm font-semibold text-ink">
                {t(`languages.${locale}`)}
              </p>
              <FormField
                name={`${primaryField}-${locale}`}
                label={primaryLabel ?? t("fields.name")}
                icon={<FiGlobe size={16} strokeWidth={1.5} />}
                defaultValue={translations?.[locale]?.[primaryField] ?? ""}
                onChange={onChange}
              />
              <FormField
                name={`description-${locale}`}
                label={t("fields.description")}
                icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
                defaultValue={translations?.[locale]?.description ?? ""}
                multiline
                onChange={onChange}
              />
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}