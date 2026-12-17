"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  FiAlignLeft,
  FiCompass,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiPhone,
  FiType,
} from "react-icons/fi";
import { toast } from "@/components/ui/Toaster";
import FormField from "@/components/common/FormField";
import PartnerOpeningHoursFields from "@/components/sections/PartnerOpeningHoursFields";
import { Button } from "@/components/ui/Button";
import { useFormErrors } from "@/hooks/useFormErrors";
import {
  createPartnerRestaurant,
  updatePartnerRestaurant,
} from "@/lib/api/partnerRestaurant";
import type { PartnerRestaurant } from "@/types";
import {
  buildRestaurantPayload,
  getInvalidHourDays,
  readRestaurantForm,
} from "@/utils/partnerRestaurant";
import { getInvalidFields } from "@/utils/validation";
import { partnerRestaurantSchema } from "@/validations/partnerRestaurant.schema";
import PartnerRestaurantDetailsFields from "@/components/sections/PartnerRestaurantDetailsFields";
type PartnerRestaurantFormProps = {
  restaurant: PartnerRestaurant | null;
  onSaved: (restaurant: PartnerRestaurant) => void;
};
function FormGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="@container flex flex-col gap-4 rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}
export default function PartnerRestaurantForm({
  restaurant,
  onSaved,
}: PartnerRestaurantFormProps) {
  const t = useTranslations("PartnerRestaurant");
  const { errors, setMultipleErrors, clearError } = useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => () => {
    clearError(field);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const {
      values,
      week: submittedWeek,
      options,
    } = readRestaurantForm(new FormData(event.currentTarget));
    const invalid = getInvalidFields(partnerRestaurantSchema, values);

    if (getInvalidHourDays(submittedWeek).length > 0) invalid.push("hours");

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
      const payload = buildRestaurantPayload(values, submittedWeek, options);
      const saved = restaurant
        ? await updatePartnerRestaurant(payload)
        : await createPartnerRestaurant(payload);

      onSaved(saved);
      toast.success(t(restaurant ? "saved" : "created"));
    } catch {
      toast.error(t("generic"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-5"
    >
      <FormGroup title={t("sections.basic")}>
        <FormField
          name="name"
          label={t("fields.name")}
          icon={<FiType size={16} strokeWidth={1.5} />}
          defaultValue={restaurant?.name}
          error={errors.name}
          onChange={clearFieldError("name")}
        />
        <FormField
          name="description"
          label={t("fields.description")}
          icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
          defaultValue={restaurant?.description ?? ""}
          multiline
          onChange={clearFieldError("description")}
        />
      </FormGroup>
      <FormGroup title={t("sections.details")}>
        <PartnerRestaurantDetailsFields
          restaurant={restaurant}
          onChange={clearFieldError("details")}
        />
      </FormGroup>
      <FormGroup title={t("sections.contact")}>
        <div className="grid gap-4 @2xl:grid-cols-2">
          <FormField
            name="phone"
            type="tel"
            label={t("fields.phone")}
            icon={<FiPhone size={16} strokeWidth={1.5} />}
            defaultValue={restaurant?.phone}
            error={errors.phone}
            onChange={clearFieldError("phone")}
          />
          <FormField
            name="whatsappNumber"
            type="tel"
            label={t("fields.whatsappNumber")}
            icon={<FiMessageCircle size={16} strokeWidth={1.5} />}
            defaultValue={restaurant?.whatsappNumber ?? ""}
            onChange={clearFieldError("whatsappNumber")}
          />
          <FormField
            name="email"
            type="email"
            label={t("fields.email")}
            icon={<FiMail size={16} strokeWidth={1.5} />}
            defaultValue={restaurant?.email ?? ""}
            error={errors.email}
            onChange={clearFieldError("email")}
          />
        </div>
      </FormGroup>

      <FormGroup title={t("sections.location")}>
        <FormField
          name="address"
          label={t("fields.address")}
          icon={<FiMapPin size={16} strokeWidth={1.5} />}
          defaultValue={restaurant?.address}
          error={errors.address}
          onChange={clearFieldError("address")}
        />
        <div className="grid gap-4 @md:grid-cols-2">
          <FormField
            name="latitude"
            label={t("fields.latitude")}
            icon={<FiCompass size={16} strokeWidth={1.5} />}
            defaultValue={restaurant?.latitude?.toString() ?? ""}
            error={errors.latitude}
            onChange={clearFieldError("latitude")}
          />
          <FormField
            name="longitude"
            label={t("fields.longitude")}
            icon={<FiCompass size={16} strokeWidth={1.5} />}
            defaultValue={restaurant?.longitude?.toString() ?? ""}
            error={errors.longitude}
            onChange={clearFieldError("longitude")}
          />
        </div>
      </FormGroup>

      <FormGroup title={t("fields.openingHours")}>
        <PartnerOpeningHoursFields
          hours={restaurant?.openingHours ?? null}
          error={errors.hours}
          onChange={clearFieldError("hours")}
        />
      </FormGroup>

      {errors.form && (
        <p role="alert" className="text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}

      <Button
        type="submit"
        variant="brand"
        disabled={isSubmitting}
        className="w-full sm:w-auto sm:self-end"
      >
        {restaurant ? t("profile.save") : t("profile.create")}
      </Button>
    </form>
  );
}
