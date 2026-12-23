"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  FiAlignLeft,
  FiCalendar,
  FiClock,
  FiLink,
  FiMapPin,
  FiPhone,
  FiType,
  FiUsers,
} from "react-icons/fi";
import PartnerTranslationFields from "@/components/sections/PartnerTranslationFields";
import FormField from "@/components/common/FormField";
import FormSection from "@/components/common/FormSection";
import SelectField from "@/components/common/SelectField";
import AdminImageField from "@/components/sections/AdminImageField";
import AdminRepeater from "@/components/sections/AdminRepeater";
import { Button } from "@/components/ui/Button";
import { EVENT_CATEGORY_IDS } from "@/constants/admin";
import { CITY_IDS, DEFAULT_CITY } from "@/constants/locations";
import { PARTNER_EVENT_STATUS_IDS } from "@/constants/partnerEvents";
import { useFormErrors } from "@/hooks/useFormErrors";
import {
  createPartnerEvent,
  updatePartnerEvent,
} from "@/lib/api/partnerEvents";
import { ApiError } from "@/lib/api/partnerClient";
import { uploadPartnerMedia } from "@/lib/api/partnerRestaurant";
import type { PartnerEvent, PartnerRestaurant } from "@/types";
import {
  EMPTY_EVENT_LISTS,
  EMPTY_HIGHLIGHT,
  EMPTY_POLICY,
  EMPTY_TICKET,
  toEventRows,
  type EventRows,
} from "@/utils/admin";
import { buildPartnerEventPayload } from "@/utils/partnerEvent";
import { getInvalidFields } from "@/utils/validation";
import { isPastVibeDate } from "@/utils/vibe";
import { partnerEventSchema } from "@/validations/partnerEvent.schema";

type PartnerEventFormProps = {
  partnerEvent: PartnerEvent | null;
  restaurant?: PartnerRestaurant | null;
  isRepost?: boolean;
  onSaved: () => void;
  onCancel: () => void;
};

export default function PartnerEventForm({
  partnerEvent,
  restaurant,
  isRepost = false,
  onSaved,
  onCancel,
}: PartnerEventFormProps) {
  const t = useTranslations("PartnerEvents");
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rows, setRows] = useState<EventRows>(() =>
    toEventRows(partnerEvent ?? EMPTY_EVENT_LISTS),
  );

  const defaults = partnerEvent ?? {
    location: restaurant?.address,
    venueName: restaurant?.name,
    venueAddress: restaurant?.address,
    bookingWhatsapp: restaurant?.whatsappNumber,
  };

  const clearFieldError = (field: string) => () => {
    clearError(field);
    clearError("form");
  };

  const updateRows =
    <K extends keyof EventRows>(key: K) =>
    (value: EventRows[K]) => {
      setRows((previous) => ({ ...previous, [key]: value }));
      clearFieldError(key)();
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
    const payload = buildPartnerEventPayload(data, rows);
    const invalid = getInvalidFields(partnerEventSchema, {
      ...payload,
      capacity: String(data.get("capacity") ?? "").trim(),
    });

    if (invalid.length > 0) {
      setMultipleErrors(
        Object.fromEntries(
          invalid.map((field) => [field, t(`errors.${field}`)]),
        ),
      );
      return;
    }

    const isDateChanged =
      isRepost || payload.eventDate !== partnerEvent?.eventDate;
    const isPublishing =
      payload.status === "PUBLISHED" && partnerEvent?.status !== "PUBLISHED";

    if ((isDateChanged || isPublishing) && isPastVibeDate(payload.eventDate)) {
      setFieldError("eventDate", t("errors.eventDatePast"));
      return;
    }

    setIsSubmitting(true);

    try {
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
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormSection title={t("sections.basics")}>
        <FormField
          name="title"
          label={t("fields.title")}
          icon={<FiType size={16} strokeWidth={1.5} />}
          defaultValue={partnerEvent?.title}
          error={errors.title}
          onChange={clearFieldError("title")}
        />
        <FormField
          name="description"
          label={t("fields.description")}
          icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
          defaultValue={partnerEvent?.description ?? ""}
          multiline
          onChange={clearFieldError("description")}
        />
        <PartnerTranslationFields
          primaryField="title"
          primaryLabel={t("fields.title")}
          translations={partnerEvent?.translations ?? null}
          onChange={clearFieldError("form")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField
            name="location"
            label={t("fields.location")}
            icon={<FiMapPin size={16} strokeWidth={1.5} />}
            defaultValue={defaults.location ?? ""}
            error={errors.location}
            onChange={clearFieldError("location")}
          />
          <SelectField
            name="category"
            label={t("fields.category")}
            defaultValue={partnerEvent?.category ?? "EVENTS"}
            options={EVENT_CATEGORY_IDS.map((id) => ({
              value: id,
              label: t(`categories.${id}`),
            }))}
            onChange={clearFieldError("form")}
          />
          <SelectField
            name="city"
            label={t("fields.city")}
            defaultValue={partnerEvent?.city ?? DEFAULT_CITY}
            options={CITY_IDS.map((id) => ({
              value: id,
              label: t(`cities.${id}`),
            }))}
            onChange={clearFieldError("form")}
          />
        </div>
      </FormSection>

      <FormSection title={t("sections.dateTime")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            name="endDate"
            type="date"
            label={t("fields.endDate")}
            icon={<FiCalendar size={16} strokeWidth={1.5} />}
            defaultValue={isRepost ? "" : (partnerEvent?.endDate ?? "")}
            error={errors.endDate}
            onChange={clearFieldError("endDate")}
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
            error={errors.endTime}
            onChange={clearFieldError("endTime")}
          />
        </div>
      </FormSection>

      <FormSection title={t("sections.image")}>
        <AdminImageField
          defaultValue={partnerEvent?.image}
          error={errors.image}
          onChange={clearFieldError("image")}
          upload={uploadImage}
          labels={imageLabels}
        />
      </FormSection>

      <FormSection title={t("sections.venue")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            name="venueName"
            label={t("fields.venueName")}
            icon={<FiMapPin size={16} strokeWidth={1.5} />}
            defaultValue={defaults.venueName ?? ""}
            onChange={clearFieldError("form")}
          />
          <FormField
            name="venueAddress"
            label={t("fields.venueAddress")}
            icon={<FiMapPin size={16} strokeWidth={1.5} />}
            defaultValue={defaults.venueAddress ?? ""}
            onChange={clearFieldError("form")}
          />
          <FormField
            name="venueMapUrl"
            label={t("fields.venueMapUrl")}
            icon={<FiLink size={16} strokeWidth={1.5} />}
            defaultValue={partnerEvent?.venueMapUrl ?? ""}
            error={errors.venueMapUrl}
            onChange={clearFieldError("venueMapUrl")}
          />
          <FormField
            name="bookingWhatsapp"
            type="tel"
            label={t("fields.bookingWhatsapp")}
            icon={<FiPhone size={16} strokeWidth={1.5} />}
            defaultValue={defaults.bookingWhatsapp ?? ""}
            error={errors.bookingWhatsapp}
            onChange={clearFieldError("bookingWhatsapp")}
          />
        </div>
      </FormSection>

      <AdminRepeater
        title={t("sections.tickets")}
        addLabel={t("repeater.addTicket")}
        removeLabel={t("repeater.remove")}
        fields={[
          { key: "name", label: t("fields.ticketName") },
          { key: "price", label: t("fields.ticketPrice") },
          { key: "priceEur", label: t("fields.ticketPriceEur") },
          { key: "description", label: t("fields.ticketDescription") },
        ]}
        rows={rows.tickets}
        emptyRow={EMPTY_TICKET}
        error={errors.tickets}
        onChange={updateRows("tickets")}
      />
      <AdminRepeater
        title={t("sections.highlights")}
        addLabel={t("repeater.addHighlight")}
        removeLabel={t("repeater.remove")}
        fields={[
          { key: "title", label: t("fields.itemTitle") },
          { key: "description", label: t("fields.itemDescription") },
        ]}
        rows={rows.highlights}
        emptyRow={EMPTY_HIGHLIGHT}
        error={errors.highlights}
        onChange={updateRows("highlights")}
      />
      <AdminRepeater
        title={t("sections.policy")}
        addLabel={t("repeater.addPolicy")}
        removeLabel={t("repeater.remove")}
        fields={[
          { key: "title", label: t("fields.itemTitle") },
          { key: "text", label: t("fields.policyText") },
        ]}
        rows={rows.policy}
        emptyRow={EMPTY_POLICY}
        error={errors.policy}
        onChange={updateRows("policy")}
      />

      <FormSection title={t("sections.publishing")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            name="capacity"
            type="number"
            label={t("fields.capacity")}
            icon={<FiUsers size={16} strokeWidth={1.5} />}
            defaultValue={partnerEvent?.capacity?.toString() ?? ""}
            error={errors.capacity}
            onChange={clearFieldError("capacity")}
          />
          <SelectField
            name="status"
            label={t("fields.status")}
            defaultValue={
              isRepost ? "DRAFT" : (partnerEvent?.status ?? "DRAFT")
            }
            options={PARTNER_EVENT_STATUS_IDS.map((id) => ({
              value: id,
              label: t(`statuses.${id}`),
            }))}
            onChange={clearFieldError("form")}
          />
        </div>
      </FormSection>

      {errors.form && (
        <p role="alert" className="text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}

      <div className="sticky bottom-0 z-10 -mx-5 -mb-5 flex justify-end gap-3 border-t border-border bg-background px-5 py-4 sm:-mx-6 sm:-mb-6 sm:px-6">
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
