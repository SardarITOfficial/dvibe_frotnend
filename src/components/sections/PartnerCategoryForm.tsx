"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FiAlignLeft, FiHash, FiType } from "react-icons/fi";

import FormField from "@/components/common/FormField";
import PartnerTranslationFields from "@/components/sections/PartnerTranslationFields";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BASE_LOCALE } from "@/constants/partnerMenu";
import { useFormErrors } from "@/hooks/useFormErrors";
import { ApiError } from "@/lib/api/partnerClient";
import {
  createPartnerCategory,
  updatePartnerCategory,
} from "@/lib/api/partnerMenu";
import type { PartnerMenuCategory } from "@/types";
import { buildCategoryPayload, readFields } from "@/utils/partnerMenu";
import { getInvalidFields } from "@/utils/validation";
import { partnerCategorySchema } from "@/validations/partnerMenu.schema";

type PartnerCategoryFormProps = {
  category: PartnerMenuCategory | null;
  onSaved: () => void;
  onCancel: () => void;
};

export default function PartnerCategoryForm({
  category,
  onSaved,
  onCancel,
}: PartnerCategoryFormProps) {
  const t = useTranslations("PartnerMenu");
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => () => {
    clearError(field);
    clearError("form");
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const data = new FormData(event.currentTarget);
    const invalid = getInvalidFields(
      partnerCategorySchema,
      readFields(data, ["name", "sortOrder"]),
    );

    if (invalid.length > 0) {
      setMultipleErrors(
        Object.fromEntries(
          invalid.map((field) => [field, t(`errors.${field}`)]),
        ),
      );
      event.currentTarget
        .querySelector<HTMLInputElement>(`[name="${invalid[0]}"]`)
        ?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = buildCategoryPayload(data);

      if (category) await updatePartnerCategory(category.id, payload);
      else await createPartnerCategory(payload);

      onSaved();
    } catch (error) {
      const isDuplicate = error instanceof ApiError && error.status === 409;

      setFieldError("form", t(isDuplicate ? "errors.duplicate" : "generic"));
      setIsSubmitting(false);
    }
  }

  const baseLanguage = t(`languages.${BASE_LOCALE}`);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          name="name"
          label={`${t("fields.name")} (${baseLanguage})`}
          icon={<FiType size={16} strokeWidth={1.5} />}
          defaultValue={category?.name}
          error={errors.name}
          onChange={clearFieldError("name")}
        />
        <FormField
          name="sortOrder"
          type="number"
          label={t("fields.sortOrder")}
          icon={<FiHash size={16} strokeWidth={1.5} />}
          defaultValue={category?.sortOrder.toString() ?? ""}
          error={errors.sortOrder}
          onChange={clearFieldError("sortOrder")}
        />
        <div className="md:col-span-2">
          <FormField
            name="description"
            label={`${t("fields.description")} (${baseLanguage})`}
            icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
            defaultValue={category?.description ?? ""}
            multiline
            onChange={clearFieldError("description")}
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm font-medium text-charcoal">
        <Input
          type="checkbox"
          name="isActive"
          defaultChecked={category?.isActive ?? true}
          className="size-4 accent-accent"
          onChange={clearFieldError("form")}
        />
        {t("fields.isActive")}
      </label>

      <PartnerTranslationFields
        translations={category?.translations ?? null}
        onChange={clearFieldError("form")}
      />

      {errors.form && (
        <p role="alert" className="text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button type="button" variant="soft" size="md" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button
          type="submit"
          variant="accent"
          size="md"
          disabled={isSubmitting}
        >
          {t("save")}
        </Button>
      </div>
    </form>
  );
}
