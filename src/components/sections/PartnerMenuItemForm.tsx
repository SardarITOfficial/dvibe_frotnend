"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiAlignLeft, FiTag, FiType, FiUpload } from "react-icons/fi";

import FormField from "@/components/common/FormField";
import PartnerTranslationFields from "@/components/sections/PartnerTranslationFields";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { BASE_LOCALE } from "@/constants/partnerMenu";

import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "@/constants/partnerMedia";
import { useFormErrors } from "@/hooks/useFormErrors";
import { createPartnerItem, updatePartnerItem } from "@/lib/api/partnerMenu";
import { uploadPartnerMedia } from "@/lib/api/partnerRestaurant";
import type { PartnerMenuCategory, PartnerMenuItem } from "@/types";
import { buildItemPayload, readFields } from "@/utils/partnerMenu";
import { getInvalidFields } from "@/utils/validation";
import { partnerItemSchema } from "@/validations/partnerMenu.schema";

type PartnerMenuItemFormProps = {
  item: PartnerMenuItem | null;
  categories: PartnerMenuCategory[];
  onSaved: () => void;
  onCancel: () => void;
};

export default function PartnerMenuItemForm({
  item,
  categories,
  onSaved,
  onCancel,
}: PartnerMenuItemFormProps) {
  const t = useTranslations("PartnerMenu");
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(item?.id ?? null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    clearError("image");
    clearError("form");
  }

  const imageSrc = previewUrl ?? item?.image;
  const clearFieldError = (field: string) => () => {
    clearError(field);
    clearError("form");
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const data = new FormData(event.currentTarget);
    const file = data.get("image");
    const image = file instanceof File && file.size > 0 ? file : null;

    const fieldErrors = Object.fromEntries(
      getInvalidFields(
        partnerItemSchema,
        readFields(data, ["categoryId", "name", "price"]),
      ).map((field) => [field, t(`errors.${field}`)]),
    );

    if (!image && !item?.image) {
      fieldErrors.image = t("errors.imageRequired");
    } else if (image && !ACCEPTED_IMAGE_TYPES.includes(image.type)) {
      fieldErrors.image = t("errors.imageInvalid");
    } else if (image && image.size > MAX_IMAGE_BYTES) {
      fieldErrors.image = t("errors.imageTooLarge");
    }

    if (Object.keys(fieldErrors).length > 0) {
      setMultipleErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    let step: "item" | "image" = "item";

    try {
      const payload = buildItemPayload(data);
      const saved = savedId
        ? await updatePartnerItem(savedId, payload)
        : await createPartnerItem(payload);

      setSavedId(saved.id);

      if (image) {
        step = "image";
        const media = await uploadPartnerMedia(image, saved.id);
        await updatePartnerItem(saved.id, { image: media.url });
      }

      onSaved();
    } catch {
      setFieldError(
        "form",
        t(step === "image" ? "errors.imageFailed" : "generic"),
      );
      setIsSubmitting(false);
    }
  }

  const baseLanguage = t(`languages.${BASE_LOCALE}`);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-charcoal">
            {t("fields.category")}
          </span>
          <Select
            name="categoryId"
            variant="field"
            aria-label={t("fields.category")}
            options={categories.map((category) => ({
              label: category.name,
              value: category.id,
            }))}
            defaultValue={item?.categoryId ?? ""}
            placeholder={t("fields.category")}
            onChange={clearFieldError("categoryId")}
          />
          {errors.categoryId && (
            <p role="alert" className="text-sm font-medium text-danger">
              {errors.categoryId}
            </p>
          )}
        </div>

        <FormField
          name="price"
          label={t("fields.price")}
          icon={<FiTag size={16} strokeWidth={1.5} />}
          defaultValue={item?.price}
          error={errors.price}
          onChange={clearFieldError("price")}
        />

        <div className="md:col-span-2">
          <FormField
            name="name"
            label={`${t("fields.name")} (${baseLanguage})`}
            icon={<FiType size={16} strokeWidth={1.5} />}
            defaultValue={item?.name}
            error={errors.name}
            onChange={clearFieldError("name")}
          />
        </div>

        <div className="md:col-span-2">
          <FormField
            name="description"
            label={`${t("fields.description")} (${baseLanguage})`}
            icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
            defaultValue={item?.description ?? ""}
            multiline
            onChange={clearFieldError("description")}
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-sm font-medium text-charcoal">
            {t("fields.image")} *
          </span>
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-border p-4">
            {imageSrc && (
              <div className="relative size-24 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={imageSrc}
                  alt={t("fields.image")}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}
            <label
              htmlFor="item-image"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-background focus-within:ring-2 focus-within:ring-navy"
            >
              <FiUpload size={16} aria-hidden />
              {imageSrc ? t("fields.imageChange") : t("fields.imageSelect")}
              <input
                id="item-image"
                type="file"
                name="image"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                className="sr-only"
                onChange={handleImageChange}
              />
            </label>
          </div>
          <p className="text-xs text-muted">{t("fields.imageHint")}</p>
          {errors.image && (
            <p role="alert" className="text-sm font-medium text-danger">
              {errors.image}
            </p>
          )}
        </div>
      </div>

      <PartnerTranslationFields
        translations={item?.translations ?? null}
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
