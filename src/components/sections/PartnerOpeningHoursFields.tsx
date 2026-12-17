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
  type DayHours,
  type WeekDay,
} from "@/utils/partnerRestaurant";

type PartnerOpeningHoursFieldsProps = {
  hours: PartnerOpeningHours | null;
  error?: string;
  onChange: () => void;
};

type PeriodRow = DayHours & { id: number };

const EDGES = ["open", "close"] as const;

function toRows(hours: PartnerOpeningHours | null) {
  const week = parseOpeningHours(hours);

  return Object.fromEntries(
    WEEK_DAYS.map((day) => [
      day,
      week[day].map((period, id) => ({ ...period, id })),
    ]),
  ) as Record<WeekDay, PeriodRow[]>;
}

export default function PartnerOpeningHoursFields({
  hours,
  error,
  onChange,
}: PartnerOpeningHoursFieldsProps) {
  const t = useTranslations("PartnerRestaurant");
  const [rows, setRows] = useState(() => toRows(hours));

  function updateDay(day: WeekDay, periods: PeriodRow[]) {
    setRows((current) => ({ ...current, [day]: periods }));
    onChange();
  }

  function addPeriod(day: WeekDay) {
    const id = Math.max(...rows[day].map((period) => period.id)) + 1;

    updateDay(day, [...rows[day], { id, open: "", close: "" }]);
  }

  function removePeriod(day: WeekDay, id: number) {
    const remaining = rows[day].filter((period) => period.id !== id);

    updateDay(
      day,
      remaining.length > 0 ? remaining : [{ id, open: "", close: "" }],
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="divide-y divide-border rounded-xl border border-border">
        {WEEK_DAYS.map((day) => {
          const periods = rows[day];
          const isClosed = periods.every(({ open, close }) => !open && !close);

          return (
            <li
              key={day}
              className="flex flex-col gap-3 p-3 @xl:flex-row @xl:items-start @xl:gap-6 @xl:p-4"
            >
              <div className="flex items-center justify-between gap-2 @xl:h-10 @xl:w-28 @xl:shrink-0">
                <span className="text-sm font-semibold text-ink">
                  {t(`days.${day}`)}
                </span>
                {isClosed && (
                  <span className="text-xs font-medium text-muted">
                    {t("fields.closed")}
                  </span>
                )}
              </div>

              <div className="flex w-full max-w-md flex-col gap-2">
                {periods.map((period, index) => (
                  <div
                    key={period.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_2.5rem] items-center gap-2"
                  >
                    {EDGES.map((edge) => (
                      <div
                        key={edge}
                        className={edge === "open" ? "contents" : "contents"}
                      >
                        {edge === "close" && (
                          <span aria-hidden className="text-muted">
                            –
                          </span>
                        )}
                        <Input
                          type="time"
                          name={`hours-${day}-${edge}`}
                          value={period[edge]}
                          aria-label={`${t(`days.${day}`)} ${t(edge === "open" ? "fields.opens" : "fields.closes")} ${index + 1}`}
                          className="h-10 w-full min-w-0 rounded-xl border border-border bg-background px-2 text-sm text-ink focus:border-accent sm:px-3"
                          onChange={(event) =>
                            updateDay(
                              day,
                              periods.map((row) =>
                                row.id === period.id
                                  ? { ...row, [edge]: event.target.value }
                                  : row,
                              ),
                            )
                          }
                        />
                      </div>
                    ))}
                    {(periods.length > 1 || !isClosed) && (
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        aria-label={`${t("fields.removePeriod")} ${t(`days.${day}`)} ${index + 1}`}
                        onClick={() => removePeriod(day, period.id)}
                      >
                        <FiX size={14} aria-hidden />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  className="gap-1.5 self-start"
                  onClick={() => addPeriod(day)}
                >
                  <FiPlus size={14} aria-hidden />
                  {t("fields.addPeriod")}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}