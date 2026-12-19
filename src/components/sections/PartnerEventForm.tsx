"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  FiAlignLeft,
  FiCalendar,
  FiClock,
  FiType,
  FiUsers,
} from "react-icons/fi";
import AdminImageField from "@/components/sections/AdminImageField";
import FormField from "@/components/common/FormField";
import SelectField from "@/components/common/SelectField";
import { Button } from "@/components/ui/Button";
import { PARTNER_EVENT_STATUS_IDS } from "@/constants/partnerEvents";
import { useFormErrors } from "@/hooks/useFormErrors";
import { isPastVibeDate } from "@/utils/vibe";
import {
  createPartnerEvent,
  updatePartnerEvent,
} from "@/lib/api/partnerEvents";
import { ApiError } from "@/lib/api/partnerClient";
import type { PartnerEvent } from "@/types";
import { buildPartnerEventPayload } from "@/utils/partnerEvent";
import { readFields } from "@/utils/partnerMenu";
import { getInvalidFields } from "@/utils/validation";
import { partnerEventSchema } from "@/validations/partnerEvent.schema";
import { uploadPartnerMedia } from "@/lib/api/partnerRestaurant";
type PartnerEventFormProps = {
  partnerEvent: PartnerEvent | null;
  isRepost?: boolean;
  onSaved: () => void;
  onCancel: () => void;
};

export default function PartnerEventForm({
  partnerEvent,
  isRepost = false,
  onSaved,
  onCancel,
}: PartnerEventFormProps) {
  const t = useTranslations("PartnerEvents");
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => () => {
    clearError(field);
    clearError("form");
  };
  const imageLabels = {
    label: t("fields.image"),
    upload: t("image.upload"),
    uploading: t("image.uploading"),
    tooLarge: t("image.tooLarge"),
    uploadFailed: t("image.uploadFailed"),
  };

  async function uploadImage(file: File) {
    const { url } = await uploadPartnerMedia(file);
    return { url };
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const data = new FormData(event.currentTarget);
    const invalid = getInvalidFields(
      partnerEventSchema,
      readFields(data, ["title", "eventDate", "startTime", "capacity"]),
    );

    if (invalid.length > 0) {
      setMultipleErrors(
        Object.fromEntries(
          invalid.map((field) => [field, t(`errors.${field}`)]),
        ),
      );
      return;
    }
    const eventDate = String(data.get("eventDate"));
    const isDateChanged = isRepost || eventDate !== partnerEvent?.eventDate;
    const isPublishing =
      data.get("status") === "PUBLISHED" &&
      partnerEvent?.status !== "PUBLISHED";

    if ((isDateChanged || isPublishing) && isPastVibeDate(eventDate)) {
      setFieldError("eventDate", t("errors.eventDatePast"));
      return;
    }
    setIsSubmitting(true);

    try {
      const payload = buildPartnerEventPayload(data);

      if (partnerEvent && !isRepost) {
        await updatePartnerEvent(partnerEvent.id, payload);
      } else {
        await createPartnerEvent(payload);
      }

      onSaved();
    } catch (error) {
      setFieldError(
        "form",
        error instanceof ApiError && error.status === 400
          ? error.message
          : t("generic"),
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <FormField
            name="title"
            label={t("fields.title")}
            icon={<FiType size={16} strokeWidth={1.5} />}
            defaultValue={partnerEvent?.title}
            error={errors.title}
            onChange={clearFieldError("title")}
          />
        </div>
        <div className="md:col-span-2">
          <FormField
            name="description"
            label={t("fields.description")}
            icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
            defaultValue={partnerEvent?.description ?? ""}
            multiline
            onChange={clearFieldError("description")}
          />
        </div>
        <div className="md:col-span-2">
          <AdminImageField
            defaultValue={partnerEvent?.image}
            error={errors.image}
            onChange={clearFieldError("image")}
            upload={uploadImage}
            labels={imageLabels}
          />
        </div>
        <FormField
          name="eventDate"
          type="date"
          label={t("fields.eventDate")}
          icon={<FiCalendar size={16} strokeWidth={1.5} />}
          defaultValue={isRepost ? "" : partnerEvent?.eventDate}
          error={errors.eventDate}
          onChange={clearFieldError("eventDate")}
        />
        <FormField
          name="capacity"
          type="number"
          label={t("fields.capacity")}
          icon={<FiUsers size={16} strokeWidth={1.5} />}
          defaultValue={partnerEvent?.capacity?.toString() ?? ""}
          error={errors.capacity}
          onChange={clearFieldError("capacity")}
        />
        <FormField
          name="startTime"
          type="time"
          label={t("fields.startTime")}
          icon={<FiClock size={16} strokeWidth={1.5} />}
          defaultValue={partnerEvent?.startTime}
          error={errors.startTime}
          onChange={clearFieldError("startTime")}
        />
        <FormField
          name="endTime"
          type="time"
          label={t("fields.endTime")}
          icon={<FiClock size={16} strokeWidth={1.5} />}
          defaultValue={partnerEvent?.endTime ?? ""}
          onChange={clearFieldError("endTime")}
        />
        <SelectField
          name="status"
          label={t("fields.status")}
          defaultValue={isRepost ? "DRAFT" : (partnerEvent?.status ?? "DRAFT")}
          options={PARTNER_EVENT_STATUS_IDS.map((id) => ({
            value: id,
            label: t(`statuses.${id}`),
          }))}
          onChange={clearFieldError("form")}
        />
      </div>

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
