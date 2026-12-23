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
} from "react-icons/fi";
import PartnerTranslationFields from "@/components/sections/PartnerTranslationFields";
import FormField from "@/components/common/FormField";
import FormSection from "@/components/common/FormSection";
import SelectField from "@/components/common/SelectField";
import AdminImageField from "@/components/sections/AdminImageField";
import AdminRepeater from "@/components/sections/AdminRepeater";
import { Button } from "@/components/ui/Button";
import { EVENT_CATEGORY_IDS, EVENT_STATUS_IDS } from "@/constants/admin";
import { CITY_IDS, DEFAULT_CITY } from "@/constants/locations";
import { useFormErrors } from "@/hooks/useFormErrors";
import { createAdminEvent, updateAdminEvent } from "@/lib/api/adminEvents";
import { ApiError } from "@/lib/api/partnerClient";
import type { AdminEvent } from "@/types";
import {
  EMPTY_EVENT_LISTS,
  EMPTY_HIGHLIGHT,
  EMPTY_POLICY,
  EMPTY_TICKET,
  buildEventPayload,
  toEventRows,
  type EventRows,
} from "@/utils/admin";
import { getInvalidFields } from "@/utils/validation";
import { adminEventSchema } from "@/validations/admin.schema";

type AdminEventFormProps = {
  adminEvent: AdminEvent | null;
  onSaved: () => void;
  onCancel: () => void;
};

export default function AdminEventForm({
  adminEvent,
  onSaved,
  onCancel,
}: AdminEventFormProps) {
  const t = useTranslations("Admin");
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rows, setRows] = useState<EventRows>(() =>
    toEventRows(adminEvent ?? EMPTY_EVENT_LISTS),
  );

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

  async function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();

    if (isSubmitting) return;

    const payload = buildEventPayload(
      new FormData(submitEvent.currentTarget),
      rows,
    );
    const invalid = getInvalidFields(adminEventSchema, payload);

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
      if (adminEvent) await updateAdminEvent(adminEvent.id, payload);
      else await createAdminEvent(payload);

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
      <FormSection title={t("sections.basics")}>
        <FormField
          name="title"
          label={t("fields.title")}
          icon={<FiType size={16} strokeWidth={1.5} />}
          defaultValue={adminEvent?.title}
          error={errors.title}
          onChange={clearFieldError("title")}
        />
        <FormField
          name="description"
          label={t("fields.description")}
          icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
          defaultValue={adminEvent?.description ?? ""}
          multiline
          onChange={clearFieldError("description")}
        />
        <PartnerTranslationFields
          primaryField="title"
          primaryLabel={t("fields.title")}
          translations={adminEvent?.translations ?? null}
          onChange={clearFieldError("form")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField
            name="location"
            label={t("fields.location")}
            icon={<FiMapPin size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.location}
            error={errors.location}
            onChange={clearFieldError("location")}
          />
          <SelectField
            name="category"
            label={t("fields.category")}
            defaultValue={adminEvent?.category ?? "EVENTS"}
            options={EVENT_CATEGORY_IDS.map((id) => ({
              value: id,
              label: t(`categories.${id}`),
            }))}
            onChange={clearFieldError("form")}
          />
          <SelectField
            name="city"
            label={t("fields.city")}
            defaultValue={adminEvent?.city ?? DEFAULT_CITY}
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
            defaultValue={adminEvent?.eventDate}
            error={errors.eventDate}
            onChange={clearFieldError("eventDate")}
          />
          <FormField
            name="endDate"
            type="date"
            label={t("fields.endDate")}
            icon={<FiCalendar size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.endDate ?? ""}
            error={errors.endDate}
            onChange={clearFieldError("endDate")}
          />
          <FormField
            name="startTime"
            type="time"
            label={t("fields.startTime")}
            icon={<FiClock size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.startTime}
            error={errors.startTime}
            onChange={clearFieldError("startTime")}
          />
          <FormField
            name="endTime"
            type="time"
            label={t("fields.endTime")}
            icon={<FiClock size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.endTime ?? ""}
            error={errors.endTime}
            onChange={clearFieldError("endTime")}
          />
        </div>
      </FormSection>

      <FormSection title={t("sections.image")}>
        <AdminImageField
          defaultValue={adminEvent?.image}
          error={errors.image}
          onChange={clearFieldError("image")}
        />
      </FormSection>

      <FormSection title={t("sections.venue")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            name="venueName"
            label={t("fields.venueName")}
            icon={<FiMapPin size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.venueName ?? ""}
            error={errors.venueName}
            onChange={clearFieldError("venueName")}
          />
          <FormField
            name="venueAddress"
            label={t("fields.venueAddress")}
            icon={<FiMapPin size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.venueAddress ?? ""}
            onChange={clearFieldError("venueName")}
          />
          <FormField
            name="venueMapUrl"
            label={t("fields.venueMapUrl")}
            icon={<FiLink size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.venueMapUrl ?? ""}
            error={errors.venueMapUrl}
            onChange={clearFieldError("venueMapUrl")}
          />
          <FormField
            name="bookingWhatsapp"
            type="tel"
            label={t("fields.bookingWhatsapp")}
            icon={<FiPhone size={16} strokeWidth={1.5} />}
            defaultValue={adminEvent?.bookingWhatsapp ?? ""}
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
        <div className="max-w-xs">
          <SelectField
            name="status"
            label={t("fields.status")}
            defaultValue={adminEvent?.status ?? "PUBLISHED"}
            options={EVENT_STATUS_IDS.map((id) => ({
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
