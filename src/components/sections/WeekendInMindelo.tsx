import { useTranslations } from "next-intl";
import { FiArrowRight } from "react-icons/fi";

import ConfirmedEventList from "@/components/sections/ConfirmedEventList";
import { Button } from "@/components/ui/Button";
import type { VibeEvent } from "@/mocks/vibeEvents";
import { VIBES_CONFIG } from "@/mocks/vibes";

type WeekendInMindeloProps = {
  events: VibeEvent[];
};

export default function WeekendInMindelo({ events }: WeekendInMindeloProps) {
  const t = useTranslations("Weekend");

  return (
    <section
      aria-labelledby="weekend-heading"
      className="bg-section-bg pb-12 font-hero lg:pb-15"
    >
      <div className="container mx-auto flex flex-col gap-6 px-4">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h2
              id="weekend-heading"
              className="font-hero text-3xl font-bold leading-[1.125] text-charcoal sm:text-4xl"
            >
              {t("title")}
            </h2>
            <p className="text-sm leading-[1.6] text-muted sm:text-base">
              {t("description")}
            </p>
          </div>

          <Button
            variant="outline"
            href={VIBES_CONFIG.href}
            className="shrink-0"
          >
            {t("cta")}
            <FiArrowRight size={16} aria-hidden />
          </Button>
        </div>

        <ConfirmedEventList
          events={events}
          emptyLabel={t("empty")}
          labelledBy="weekend-heading"
          showDate
        />
      </div>
    </section>
  );
}