"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  FiAlignLeft,
  FiHash,
  FiLink,
  FiMapPin,
  FiType,
} from "react-icons/fi";

import FormField from "@/components/common/FormField";
import SelectField from "@/components/common/SelectField";
import AdminImageField from "@/components/sections/AdminImageField";
import { Button } from "@/components/ui/Button";
import { SUNSET_STATUS_IDS } from "@/constants/admin";
import { useFormErrors } from "@/hooks/useFormErrors";
import { createAdminBeach, updateAdminBeach } from "@/lib/api/adminBeaches";
import { ApiError } from "@/lib/api/partnerClient";
import type {
  AdminBeach,
  AdminBeachInput,
  BeachHighlight,
} from "@/types/beach";
import { getInvalidFields } from "@/utils/validation";
import { adminBeachSchema } from "@/validations/admin.schema";

const HIGHLIGHTS: readonly BeachHighlight[] = [
  "calm-water",
  "family",
  "lively",
  "windsurf",
];

type AdminBeachFormProps = {
  beach: AdminBeach | null;
  onSaved: () => void;
  onCancel: () => void;
};

function buildPayload(data: FormData): AdminBeachInput {
  const read = (name: string) => String(data.get(name) ?? "").trim();

  return {
    name: read("name"),
    description: read("description") || null,
    location: read("location"),
    highlight:
      HIGHLIGHTS.find((id) => id === read("highlight")) ?? "calm-water",
    image: read("image"),
    mapUrl: read("mapUrl"),
    status: read("status") === "DRAFT" ? "DRAFT" : "PUBLISHED",
    sortOrder: Number(read("sortOrder") || 0),
  };
}

export default function AdminBeachForm({
  beach,
  onSaved,
  onCancel,
}: AdminBeachFormProps) {
  const t = useTranslations("Admin");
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

    const payload = buildPayload(new FormData(event.currentTarget));
    const invalid = getInvalidFields(adminBeachSchema, payload);

    if (invalid.length > 0) {
      setMultipleErrors(
        Object.fromEntries(
          invalid.map((field) => [field, t(`errors.${field}`)]),
        ),
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if (beach) await updateAdminBeach(beach.id, payload);
      else await createAdminBeach(payload);

      onSaved();
    } catch (error) {
      setFieldError(
        "form",
        error instanceof ApiError && error.status === 400
          ? error.message
          : t("errors.generic"),
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormField
        name="name"
        label={t("fields.name")}
        icon={<FiType size={16} strokeWidth={1.5} />}
        defaultValue={beach?.name}
        error={errors.name}
        onChange={clearFieldError("name")}
      />
      <FormField
        name="description"
        label={t("fields.description")}
        icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
        defaultValue={beach?.description ?? ""}
        multiline
        onChange={clearFieldError("description")}
      />
      <FormField
        name="location"
        label={t("fields.location")}
        icon={<FiMapPin size={16} strokeWidth={1.5} />}
        defaultValue={beach?.location}
        error={errors.location}
        onChange={clearFieldError("location")}
      />
      <SelectField
        name="highlight"
        label={t("fields.highlight")}
        defaultValue={beach?.highlight ?? "calm-water"}
        options={HIGHLIGHTS.map((id) => ({
          value: id,
          label: t(`highlights.${id}`),
        }))}
        onChange={clearFieldError("form")}
      />
      <AdminImageField
        defaultValue={beach?.image}
        error={errors.image}
        onChange={clearFieldError("image")}
      />
      <FormField
        name="mapUrl"
        label={t("fields.mapUrl")}
        icon={<FiLink size={16} strokeWidth={1.5} />}
        defaultValue={beach?.mapUrl}
        error={errors.mapUrl}
        onChange={clearFieldError("mapUrl")}
      />
      <FormField
        name="sortOrder"
        type="number"
        label={t("fields.sortOrder")}
        icon={<FiHash size={16} strokeWidth={1.5} />}
        defaultValue={beach?.sortOrder.toString() ?? "0"}
        error={errors.sortOrder}
        onChange={clearFieldError("sortOrder")}
      />
      <SelectField
        name="status"
        label={t("fields.status")}
        defaultValue={beach?.status ?? "PUBLISHED"}
        options={SUNSET_STATUS_IDS.map((id) => ({
          value: id,
          label: t(`statuses.${id}`),
        }))}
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