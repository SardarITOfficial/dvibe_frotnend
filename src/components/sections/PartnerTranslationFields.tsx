"use client";

import { useTranslations } from "next-intl";
import { FiAlignLeft, FiGlobe } from "react-icons/fi";

import FormField from "@/components/common/FormField";
import { TRANSLATION_LOCALES } from "@/constants/partnerMenu";
import type { PartnerTranslations } from "@/types";
import { getTranslationValue } from "@/utils/partnerMenu";

type PartnerTranslationFieldsProps = {
  translations: PartnerTranslations | null;
  onChange: () => void;
};

export default function PartnerTranslationFields({
  translations,
  onChange,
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
                name={`name-${locale}`}
                label={t("fields.name")}
                icon={<FiGlobe size={16} strokeWidth={1.5} />}
                defaultValue={getTranslationValue(translations, locale, "name")}
                onChange={onChange}
              />
              <FormField
                name={`description-${locale}`}
                label={t("fields.description")}
                icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
                defaultValue={getTranslationValue(
                  translations,
                  locale,
                  "description",
                )}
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