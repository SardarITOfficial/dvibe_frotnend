"use client";

import type { FormEvent, ReactNode } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa";
import {
  FiCalendar,
  FiClock,
  FiMessageSquare,
  FiPhone,
  FiUser,
  FiUsers,
} from "react-icons/fi";

import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/Button";
import { useFormErrors } from "@/hooks/useFormErrors";
import { getInvalidFields } from "@/utils/validation";
import { buildWhatsAppHref } from "@/utils/whatsapp";
import { reservationSchema } from "@/validations";

type RestaurantReservationProps = {
  restaurantName: string;
  whatsapp: string;
};

type FieldConfig = {
  name: string;
  type: string;
  icon: ReactNode;
  autoComplete?: string;
};

const RESERVATION_FIELDS: FieldConfig[] = [
  {
    name: "date",
    type: "date",
    icon: <FiCalendar size={16} strokeWidth={1.5} />,
  },
  {
    name: "time",
    type: "time",
    icon: <FiClock size={16} strokeWidth={1.5} />,
  },
  {
    name: "guests",
    type: "number",
    icon: <FiUsers size={16} strokeWidth={1.5} />,
  },
];

const CONTACT_FIELDS: FieldConfig[] = [
  {
    name: "name",
    type: "text",
    autoComplete: "name",
    icon: <FiUser size={16} strokeWidth={1.5} />,
  },
  {
    name: "phone",
    type: "tel",
    autoComplete: "tel",
    icon: <FiPhone size={16} strokeWidth={1.5} />,
  },
];

const VALUE_FIELDS = [
  ...RESERVATION_FIELDS,
  ...CONTACT_FIELDS,
  { name: "note" },
].map(({ name }) => name);

export default function RestaurantReservation({
  restaurantName,
  whatsapp,
}: RestaurantReservationProps) {
  const t = useTranslations("Reservation");
  const format = useFormatter();
  const { errors, setMultipleErrors, clearError } = useFormErrors();

  const clearFieldError = (field: string) => () => clearError(field);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      VALUE_FIELDS.map((field) => [field, String(data.get(field) ?? "").trim()]),
    );
    const invalid = getInvalidFields(reservationSchema, values);

    if (invalid.length > 0) {
      setMultipleErrors(
        Object.fromEntries(invalid.map((field) => [field, t(`errors.${field}`)])),
      );
      return;
    }

    const message = [
      t("message.greeting", { restaurant: restaurantName }),
      t("message.customer", { name: values.name, phone: values.phone }),
      t("message.schedule", {
        date: format.dateTime(new Date(`${values.date}T00:00:00Z`), {
          dateStyle: "long",
          timeZone: "UTC",
        }),
        time: values.time,
        guests: values.guests,
      }),
      values.note && t("message.note", { note: values.note }),
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      buildWhatsAppHref(whatsapp, message),
      "_blank",
      "noopener,noreferrer",
    );
  }

  const renderField = ({ name, type, icon, autoComplete }: FieldConfig) => (
    <FormField
      key={name}
      name={name}
      type={type}
      autoComplete={autoComplete}
      label={t(`fields.${name}`)}
      icon={icon}
      error={errors[name]}
      onChange={clearFieldError(name)}
    />
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-charcoal">
          {t("reservationTitle")}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {RESERVATION_FIELDS.map(renderField)}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-charcoal">{t("contactTitle")}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {CONTACT_FIELDS.map(renderField)}
        </div>
        <FormField
          name="note"
          type="text"
          label={t("fields.note")}
          icon={<FiMessageSquare size={16} strokeWidth={1.5} />}
          error={errors.note}
          onChange={clearFieldError("note")}
        />
      </div>

      <div className="flex flex-col gap-3">
        <Button type="submit" variant="accent" className="w-full">
          <FaWhatsapp size={18} aria-hidden />
          {t("submit")}
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted">
          {t("direct")}
        </p>
      </div>
    </form>
  );
}