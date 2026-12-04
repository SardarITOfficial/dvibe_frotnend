import Image from "next/image";
import { useTranslations } from "next-intl";

import ConfirmedEventList from "@/components/sections/ConfirmedEventList";
import type { VibeEvent } from "@/mocks/vibeEvents";
import { WEATHER_CONFIG } from "@/mocks/weather";
import type { WeatherIcon } from "@/mocks/weather";

type TodayInMindeloProps = {
  events: VibeEvent[];
};

function MetricIcon({ icon }: { icon: WeatherIcon }) {
  if (icon.type === "image") {
    return (
      <Image
        src={icon.src}
        alt=""
        width={icon.width}
        height={icon.height}
        className="size-6 shrink-0"
      />
    );
  }

  const Icon = icon.component;

  return <Icon size={20} className={`shrink-0 ${icon.className}`} />;
}

export default function TodayInMindelo({ events }: TodayInMindeloProps) {
  const t = useTranslations("Weather");

  const { image, metrics } = WEATHER_CONFIG;

  return (
    <section
      aria-labelledby="today-heading"
      className="relative overflow-hidden rounded-3xl border border-border bg-background sm:rounded-xl sm:border-0 sm:bg-cream xl:flex"
    >
      <svg aria-hidden focusable="false" className="absolute size-0">
        <defs>
          <clipPath id="weather-panel-clip" clipPathUnits="objectBoundingBox">
            <path d="M0,0 H0.985 C0.945,0.25 0.925,0.75 0.9,1 H0 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative flex items-center px-5 pb-5 pt-6 sm:px-6 sm:py-8 xl:w-[38%] xl:max-w-125.25 xl:shrink-0 xl:self-stretch xl:py-6 xl:pl-9.5 xl:pr-0 xl:[clip-path:url(#weather-panel-clip)]">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1280px) 501px, 100vw"
          className="hidden object-cover sm:block"
        />
        <span
          aria-hidden
          className="absolute inset-0 hidden bg-linear-to-l from-accent/50 to-accent sm:block"
        />

        <div className="relative flex max-w-74.25 flex-col gap-1">
          <h2
            id="today-heading"
            className="font-hero text-3xl font-bold leading-[1.2] text-charcoal sm:font-display sm:font-normal sm:italic sm:leading-[1.35] sm:text-background xl:text-[40px]"
          >
            {t("title")}
          </h2>
          <p className="text-sm leading-[1.6] text-muted sm:text-base sm:text-background">
            {t("description")}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4 px-5 pb-6 sm:px-6 xl:flex-1 xl:py-6 xl:pl-5.25 xl:pr-9">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {metrics.map((metric) => (
            <li key={metric.id} className="flex items-center gap-2">
              <MetricIcon icon={metric.icon} />
              <span className="text-sm font-semibold text-charcoal">
                {metric.value}
              </span>
              <span className="text-sm text-muted">
                {t(`metrics.${metric.id}`)}
              </span>
            </li>
          ))}
        </ul>

        <ConfirmedEventList
          events={events}
          emptyLabel={t("empty")}
          labelledBy="today-heading"
        />
      </div>
    </section>
  );
}