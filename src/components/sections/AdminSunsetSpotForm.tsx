"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  FiAlignLeft,
  FiClock,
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
import {
  createAdminSunsetSpot,
  updateAdminSunsetSpot,
} from "@/lib/api/adminSunsetSpots";
import { ApiError } from "@/lib/api/partnerClient";
import type { AdminSunsetSpot } from "@/types";
import { buildSunsetSpotPayload } from "@/utils/admin";
import { getInvalidFields } from "@/utils/validation";
import { adminSunsetSpotSchema } from "@/validations/admin.schema";

type AdminSunsetSpotFormProps = {
  spot: AdminSunsetSpot | null;
  onSaved: () => void;
  onCancel: () => void;
};

export default function AdminSunsetSpotForm({
  spot,
  onSaved,
  onCancel,
}: AdminSunsetSpotFormProps) {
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

    const payload = buildSunsetSpotPayload(new FormData(event.currentTarget));
    const invalid = getInvalidFields(adminSunsetSpotSchema, payload);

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
      if (spot) await updateAdminSunsetSpot(spot.id, payload);
      else await createAdminSunsetSpot(payload);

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
        defaultValue={spot?.name}
        error={errors.name}
        onChange={clearFieldError("name")}
      />
      <FormField
        name="description"
        label={t("fields.description")}
        icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
        defaultValue={spot?.description ?? ""}
        multiline
        onChange={clearFieldError("description")}
      />
      <FormField
        name="location"
        label={t("fields.location")}
        icon={<FiMapPin size={16} strokeWidth={1.5} />}
        defaultValue={spot?.location}
        error={errors.location}
        onChange={clearFieldError("location")}
      />
      <FormField
        name="bestTime"
        type="time"
        label={t("fields.bestTime")}
        icon={<FiClock size={16} strokeWidth={1.5} />}
        defaultValue={spot?.bestTime}
        error={errors.bestTime}
        onChange={clearFieldError("bestTime")}
      />

      <AdminImageField
        defaultValue={spot?.image}
        error={errors.image}
        onChange={clearFieldError("image")}
      />

      <FormField
        name="mapUrl"
        label={t("fields.mapUrl")}
        icon={<FiLink size={16} strokeWidth={1.5} />}
        defaultValue={spot?.mapUrl}
        error={errors.mapUrl}
        onChange={clearFieldError("mapUrl")}
      />
      <FormField
        name="sortOrder"
        type="number"
        label={t("fields.sortOrder")}
        icon={<FiHash size={16} strokeWidth={1.5} />}
        defaultValue={spot?.sortOrder.toString() ?? "0"}
        error={errors.sortOrder}
        onChange={clearFieldError("sortOrder")}
      />
      <SelectField
        name="status"
        label={t("fields.status")}
        defaultValue={spot?.status ?? "PUBLISHED"}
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