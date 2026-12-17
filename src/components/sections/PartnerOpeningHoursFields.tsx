"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiPlus, FiX } from "react-icons/fi";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { PartnerOpeningHours } from "@/types";
import {
  WEEK_DAYS,
  parseOpeningHours,
  type WeekDay,
} from "@/utils/partnerRestaurant";

type PartnerOpeningHoursFieldsProps = {
  hours: PartnerOpeningHours | null;
  error?: string;
  onChange: () => void;
};

function toRows(hours: PartnerOpeningHours | null) {
  const week = parseOpeningHours(hours);

  return Object.fromEntries(
    WEEK_DAYS.map((day) => [
      day,
      week[day].map((period, id) => ({ ...period, id })),
    ]),
  ) as Record<WeekDay, { id: number; open: string; close: string }[]>;
}

export default function PartnerOpeningHoursFields({
  hours,
  error,
  onChange,
}: PartnerOpeningHoursFieldsProps) {
  const t = useTranslations("PartnerRestaurant");
  const [rows, setRows] = useState(() => toRows(hours));

  function addPeriod(day: WeekDay) {
    setRows((current) => {
      const id = current[day][current[day].length - 1].id + 1;

      return {
        ...current,
        [day]: [...current[day], { id, open: "", close: "" }],
      };
    });
    onChange();
  }

  function removePeriod(day: WeekDay, id: number) {
    setRows((current) => ({
      ...current,
      [day]: current[day].filter((period) => period.id !== id),
    }));
    onChange();
  }

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1 text-sm font-medium text-charcoal">
        {t("fields.openingHours")}
      </legend>
      <div className="grid items-start gap-3 lg:grid-cols-2 lg:gap-x-10">
        {WEEK_DAYS.map((day) => (
          <div key={day} className="flex flex-col gap-2">
            {rows[day].map((period, index) => (
              <div
                key={period.id}
                className="grid grid-cols-[4rem_1fr_1fr_2.5rem] items-center gap-3"
              >
                <span className="text-sm font-semibold text-ink">
                  {index === 0 ? t(`days.${day}`) : null}
                </span>
                {(["open", "close"] as const).map((edge) => (
                  <Input
                    key={edge}
                    type="time"
                    name={`hours-${day}-${edge}`}
                    defaultValue={period[edge]}
                    aria-label={`${t(`days.${day}`)} ${t(edge === "open" ? "fields.opens" : "fields.closes")}${index > 0 ? ` ${index + 1}` : ""}`}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-ink focus:border-accent"
                    onChange={onChange}
                  />
                ))}
                {index > 0 && (
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    aria-label={`${t("fields.removePeriod")} ${t(`days.${day}`)} ${index + 1}`}
                    onClick={() => removePeriod(day, period.id)}
                  >
                    <FiX size={16} aria-hidden />
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="soft"
              size="sm"
              className="ml-19 self-start"
              onClick={() => addPeriod(day)}
            >
              <FiPlus size={14} aria-hidden />
              {t("fields.addPeriod")}
            </Button>
          </div>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}