import { useLocale, useTranslations } from "next-intl";
import { LuShip } from "react-icons/lu";

import { Button } from "@/components/ui/Button";
import type { FerrySailing } from "@/types/ferry";
import { WEEK_DAYS, formatWeekday } from "@/utils/ferry";

const STATUS_CLASSES: Record<FerrySailing["status"], string> = {
  ON_SCHEDULE: "bg-success/10 text-success",
  DELAYED: "bg-card text-muted",
  CANCELLED: "bg-danger/10 text-danger",
};

export default function FerrySchedules({
  sailings,
}: {
  sailings: FerrySailing[];
}) {
  const t = useTranslations("Ferry.page");
  const locale = useLocale();

  const lastUpdated = sailings
    .map(({ updatedAt }) => updatedAt)
    .sort()
    .at(-1);

  const formatDays = (days: number[]) =>
    days.length === 7
      ? t("daily")
      : WEEK_DAYS.filter((day) => days.includes(day))
          .map((day) => formatWeekday(day, locale))
          .join(", ");

  const groups = [
    { direction: "DEPARTURE", title: t("departures") },
    { direction: "ARRIVAL", title: t("arrivals") },
  ] as const;

  return (
    <>
      <section className="bg-background_deep pb-12 pt-32 font-hero text-background">
        <div className="container mx-auto flex flex-col items-start gap-4 px-4">
          <h1 className="text-3xl font-bold sm:text-5xl">{t("title")}</h1>
          <p>{t("note")}</p>
          <Button variant="accent" href="/taxi">
            {t("taxiLink")}
          </Button>
        </div>
      </section>

      <section className="flex-1 bg-section-bg py-12 font-hero lg:py-15">
        <div className="container mx-auto grid gap-8 px-4 lg:grid-cols-2">
          {groups.map(({ direction, title }) => {
            const items = sailings.filter(
              (sailing) => sailing.direction === direction,
            );

            return (
              <div key={direction} className="flex flex-col gap-4">
                <h2 className="text-2xl font-bold text-accent">{title}</h2>
                {items.length === 0 && <p className="text-muted">{t("empty")}</p>}
                <ul className="flex flex-col gap-3">
                  {items.map((sailing) => (
                    <li
                      key={sailing.id}
                      className="flex flex-wrap items-center gap-4 rounded-xl bg-background p-4 shadow-md"
                    >
                      <LuShip size={24} aria-hidden className="text-accent" />
                      <p className="text-xl font-bold text-charcoal">
                        {sailing.time}
                      </p>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="font-semibold text-charcoal">
                          {sailing.from} → {sailing.to}
                        </p>
                        <p className="text-xs text-subtle">
                          {sailing.operator} · {formatDays(sailing.days)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASSES[sailing.status]}`}
                      >
                        {t(`statuses.${sailing.status}`)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {lastUpdated && (
          <p className="container mx-auto mt-8 px-4 text-sm text-subtle">
            {t("lastUpdated", {
              date: new Intl.DateTimeFormat(locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Atlantic/Cape_Verde",
              }).format(new Date(lastUpdated)),
            })}
          </p>
        )}
      </section>
    </>
  );
}