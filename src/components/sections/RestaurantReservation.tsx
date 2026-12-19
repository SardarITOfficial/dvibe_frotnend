"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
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
import { createReservation } from "@/lib/api/reservations";
import { useRouter } from "@/lib/i18n/navigation";
import { getInvalidFields } from "@/utils/validation";
import { reservationSchema } from "@/validations";
import { ApiError } from "@/lib/api/partnerClient";
import { buildLoginHref } from "@/utils/redirect";
type RestaurantReservationProps = {
  restaurantId: string;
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
  restaurantId,
}: RestaurantReservationProps) {
  const t = useTranslations("Reservation");
  const router = useRouter();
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

    setIsSubmitting(true);

    try {
      const reservation = await createReservation({
        restaurantId,
        customerName: values.name,
        customerPhone: values.phone,
        reservationDate: values.date,
        reservationTime: values.time,
        guestCount: Number(values.guests),
        specialRequest: values.note || null,
      });

      router.push(`/reservations/${reservation.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push(
          buildLoginHref(`/restaurants/${restaurantId}/reservation`),
        );
        return;
      }

      setFieldError("form", t("errors.form"));
      setIsSubmitting(false);
    }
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

      {errors.form && (
        <p role="alert" className="text-sm font-medium text-danger">
          {errors.form}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          variant="accent"
          disabled={isSubmitting}
          className="w-full"
        >
          <FiCalendar size={18} aria-hidden />
          {t("submit")}
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted">
          {t("direct")}
        </p>
      </div>
    </form>
  );
}