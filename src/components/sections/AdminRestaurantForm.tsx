"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ValidationError } from "yup";

import AdminImageField from "@/components/sections/AdminImageField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "@/components/ui/Toaster";
import { useFormErrors } from "@/hooks/useFormErrors";
import { updateAdminRestaurant } from "@/lib/api/adminRestaurants";
import type { AdminRestaurant } from "@/types/adminRestaurant";
import { adminRestaurantSchema } from "@/validations/admin.schema";

const TEXT_FIELDS = ["name", "address", "phone", "whatsappNumber"] as const;
const IMAGE_FIELDS = ["logo", "coverImage"] as const;

export default function AdminRestaurantForm({
  restaurant,
  onSaved,
  onCancel,
}: {
  restaurant: AdminRestaurant;
  onSaved: (restaurant: AdminRestaurant) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("Admin");
  const { errors, setMultipleErrors, clearError, clearAllErrors } =
    useFormErrors();
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const values = {
      name: read("name"),
      address: read("address"),
      phone: read("phone"),
      whatsappNumber: read("whatsappNumber"),
      logo: read("logo"),
      coverImage: read("coverImage"),
    };

    clearAllErrors();
    setIsSaving(true);

    try {
      await adminRestaurantSchema.validate(values, { abortEarly: false });
      onSaved(await updateAdminRestaurant(restaurant.id, values));
      toast.success(t("restaurants.saved"));
    } catch (failure) {
      if (failure instanceof ValidationError) {
        setMultipleErrors(
          Object.fromEntries(
            failure.inner.map(({ path = "" }) => [path, t(`errors.${path}`)]),
          ),
        );
      } else {
        toast.error(t("errors.generic"));
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {TEXT_FIELDS.map((name) => (
        <div key={name} className="flex flex-col gap-1.5">
          <label
            htmlFor={`field-${name}`}
            className="text-sm font-medium text-charcoal"
          >
            {t(`restaurants.fields.${name}`)}
          </label>
          <Input
            id={`field-${name}`}
            name={name}
            variant="bare"
            wrapperClassName="h-12 rounded-xl border border-border bg-background px-4 focus-within:border-accent"
            defaultValue={restaurant[name] ?? ""}
            aria-invalid={Boolean(errors[name])}
            onChange={() => clearError(name)}
          />
          {errors[name] && (
            <p role="alert" className="text-sm font-medium text-danger">
              {errors[name]}
            </p>
          )}
        </div>
      ))}

      {IMAGE_FIELDS.map((name) => (
        <AdminImageField
          key={name}
          name={name}
          defaultValue={restaurant[name]}
          error={errors[name]}
          onChange={() => clearError(name)}
          labels={{
            label: t(`restaurants.fields.${name}`),
            upload: t("image.upload"),
            uploading: t("image.uploading"),
            tooLarge: t("image.tooLarge"),
            uploadFailed: t("image.uploadFailed"),
          }}
        />
      ))}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" variant="accent" size="sm" disabled={isSaving}>
          {t("save")}
        </Button>
      </div>
    </form>
  );
}