"use client";

import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/Input";
import type { PartnerRestaurant } from "@/types";
import {
  PRICE_LEVELS,
  RESTAURANT_CATEGORIES,
} from "@/utils/partnerRestaurant";

type PartnerRestaurantDetailsFieldsProps = {
  restaurant: PartnerRestaurant | null;
  onChange: () => void;
};

const CHIP =
  "cursor-pointer rounded-full border border-border px-4 py-2 text-sm font-medium text-ink has-checked:border-accent has-checked:bg-accent has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-accent";

export default function PartnerRestaurantDetailsFields({
  restaurant,
  onChange,
}: PartnerRestaurantDetailsFieldsProps) {
  const t = useTranslations("PartnerRestaurant");

  return (
    <div className="flex flex-col gap-5">
      <label className={`${CHIP} self-start`}>
        <Input
          type="checkbox"
          name="takeawayEnabled"
          defaultChecked={restaurant?.takeawayEnabled ?? true}
          className="sr-only"
          onChange={onChange}
        />
        {t("fields.takeaway")}
      </label>

      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm font-semibold text-ink">
          {t("fields.priceLevel")}
        </legend>
        {["", ...PRICE_LEVELS].map((level) => (
          <label key={level} className={CHIP}>
            <Input
              type="radio"
              name="priceLevel"
              value={level}
              defaultChecked={(restaurant?.priceLevel ?? "") === level}
              className="sr-only"
              onChange={onChange}
            />
            {typeof level === "number" ? "€".repeat(level) : t("fields.priceNotSet")}
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm font-semibold text-ink">
          {t("fields.categories")}
        </legend>
        {RESTAURANT_CATEGORIES.map((category) => (
          <label key={category} className={CHIP}>
            <Input
              type="checkbox"
              name="categories"
              value={category}
              defaultChecked={restaurant?.categories?.includes(category)}
              className="sr-only"
              onChange={onChange}
            />
            {t(`categories.${category}`)}
          </label>
        ))}
      </fieldset>
    </div>
  );
}