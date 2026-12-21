import { useTranslations } from "next-intl";

import VibeEventCard from "@/components/sections/VibeEventCard";
import VibeFilters from "@/components/sections/VibeFilters";
import VibeTimeFilters from "@/components/sections/VibeTimeFilters";
import { DEFAULT_CITY } from "@/constants/locations";
import type { VibeEvent } from "@/mocks/vibeEvents";
import type { CityId } from "@/types/location";
import { filterByCity } from "@/utils/location";
import {
  filterVibeEvents,
  parseVibeFilter,
  parseVibeTimeFilter,
  type VibeFilter,
  type VibeTimeFilter,
} from "@/utils/vibe";
import { FiCalendar } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
type VibeEventsSectionProps = {
  allEvents: VibeEvent[];
  category: VibeFilter;
  time: VibeTimeFilter;
  today: string;
  city?: CityId;
};

export default function VibeEventsSection({
  allEvents,
  category,
  time,
  today,
  city = DEFAULT_CITY,
}: VibeEventsSectionProps) {
  const t = useTranslations("Vibe");
  const events = filterVibeEvents(filterByCity(allEvents, city), {
    category,
    time,
    today,
  });
  const isFiltered =
    category !== parseVibeFilter(undefined) ||
    time !== parseVibeTimeFilter(undefined);
  return (
    <section
      aria-labelledby="vibe-events-heading"
      className="flex-1 bg-section-bg py-12 font-hero lg:py-15"
    >
      <div className="container mx-auto flex flex-col gap-8 px-4 lg:gap-12">
        <div className="flex flex-col gap-6">
          <h2
            id="vibe-events-heading"
            className="font-hero text-3xl font-bold leading-[1.125] text-accent sm:text-4xl"
          >
            {t("page.eventsTitle")}
          </h2>
          <div className="flex flex-col gap-4">
            <VibeFilters active={category} time={time} city={city} />
            <VibeTimeFilters
              active={time}
              category={category}
              today={today}
              city={city}
            />
          </div>
        </div>

        {events.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <li key={event.id}>
                <VibeEventCard event={event} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-background px-6 py-12 text-center shadow-md sm:py-16">
            <span className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent">
              <FiCalendar size={28} aria-hidden />
            </span>
            <p className="text-xl font-bold text-charcoal sm:text-2xl">
              {t("page.emptyTitle")}
            </p>
            <p className="max-w-md text-base text-muted">{t("page.empty")}</p>
            {isFiltered && (
              <Button
                variant="accent"
                href={city === DEFAULT_CITY ? "/vibe" : `/vibe?city=${city}`}
              >
                {t("page.viewAll")}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
