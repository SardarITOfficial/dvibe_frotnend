"use client";

import { useState, type FormEvent } from "react";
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

import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useFormErrors } from "@/hooks/useFormErrors";
import {
  createPartnerRestaurant,
  updatePartnerRestaurant,
} from "@/lib/api/partnerRestaurant";
import type { PartnerRestaurant } from "@/types";
import {
  WEEK_DAYS,
  buildRestaurantPayload,
  getInvalidHourDays,
  parseOpeningHours,
  readRestaurantForm,
} from "@/utils/partnerRestaurant";
import { getInvalidFields } from "@/utils/validation";
import { partnerRestaurantSchema } from "@/validations/partnerRestaurant.schema";

type PartnerRestaurantFormProps = {
  restaurant: PartnerRestaurant | null;
  onSaved: (restaurant: PartnerRestaurant) => void;
};

export default function PartnerRestaurantForm({
  restaurant,
  onSaved,
}: PartnerRestaurantFormProps) {
  const t = useTranslations("PartnerRestaurant");
  const { errors, setMultipleErrors, setFieldError, clearError } =
    useFormErrors();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const week = parseOpeningHours(restaurant?.openingHours ?? null);

  const clearFieldError = (field: string) => () => {
    clearError(field);
    clearError("form");
    setIsSaved(false);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const { values, week: submittedWeek } = readRestaurantForm(
      new FormData(event.currentTarget),
    );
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
      const payload = buildRestaurantPayload(values, submittedWeek);
      const saved = restaurant
        ? await updatePartnerRestaurant(payload)
        : await createPartnerRestaurant(payload);

      onSaved(saved);
      setIsSaved(true);
    } catch {
      setFieldError("form", t("generic"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-8 rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          name="name"
          label={t("fields.name")}
          icon={<FiType size={16} strokeWidth={1.5} />}
          defaultValue={restaurant?.name}
          error={errors.name}
          onChange={clearFieldError("name")}
        />
        <FormField
          name="address"
          label={t("fields.address")}
          icon={<FiMapPin size={16} strokeWidth={1.5} />}
          defaultValue={restaurant?.address}
          error={errors.address}
          onChange={clearFieldError("address")}
        />
        <div className="md:col-span-2">
          <FormField
            name="description"
            label={t("fields.description")}
            icon={<FiAlignLeft size={16} strokeWidth={1.5} />}
            defaultValue={restaurant?.description ?? ""}
            multiline
            onChange={clearFieldError("description")}
          />
        </div>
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
        <div className="grid grid-cols-2 gap-3">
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
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 text-sm font-medium text-charcoal">
          {t("fields.openingHours")}
        </legend>
        <div className="grid gap-3 lg:grid-cols-2 lg:gap-x-10">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="grid grid-cols-[4rem_1fr_1fr] items-center gap-3"
            >
              <span className="text-sm font-semibold text-ink">
                {t(`days.${day}`)}
              </span>
              {(["open", "close"] as const).map((edge) => (
                <Input
                  key={edge}
                  type="time"
                  name={`hours-${day}-${edge}`}
                  defaultValue={week[day][edge]}
                  aria-label={`${t(`days.${day}`)} ${t(edge === "open" ? "fields.opens" : "fields.closes")}`}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-ink focus:border-accent"
                  onChange={clearFieldError("hours")}
                />
              ))}
            </div>
          ))}
        </div>
        {errors.hours && (
          <p role="alert" className="text-sm font-medium text-danger">
            {errors.hours}
          </p>
        )}
      </fieldset>

      {errors.form && (
        <p role="alert" className="text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}
      {isSaved && (
        <p role="status" className="text-sm font-medium text-success">
          {t("saved")}
        </p>
      )}

      <Button
        type="submit"
        variant="accent"
        disabled={isSubmitting}
        className="w-full sm:w-auto sm:self-end"
      >
        {restaurant ? t("profile.save") : t("profile.create")}
      </Button>
    </form>
  );
}
