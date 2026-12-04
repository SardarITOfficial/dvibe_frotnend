import Image from "next/image";
import { useTranslations } from "next-intl";

import HeroSearchForm from "@/components/sections/HeroSearchForm";
import { Button } from "@/components/ui/Button";
import { HERO_CONFIG } from "@/mocks/hero";
import TodayInMindelo from "@/components/sections/TodayInMindelo";
import type { VibeEvent } from "@/mocks/vibeEvents";
type HeroSectionProps = {
  todayEvents?: VibeEvent[];
};

export default function HeroSection({ todayEvents = [] }: HeroSectionProps) {
  const t = useTranslations("Hero");

  const { image, categories } = HERO_CONFIG;

  return (
    <>
      <section
        id="hero"
        aria-labelledby="hero-heading"
        className="relative flex items-center overflow-hidden pb-8 pt-24 font-hero sm:min-h-[70svh] sm:pb-16 sm:pt-28 lg:pb-12 lg:pt-44.75"
      >
        <Image
          src={image.src}
          alt={t("imageAlt")}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-l from-black/10 to-black/50"
        />

        <div className="container relative mx-auto px-4">
          <div className="flex max-w-3xl flex-col items-start gap-4">
            <span className="rounded-full border-[0.5px] border-background/20 bg-background/10 px-3 py-2 text-xs font-medium uppercase leading-4 tracking-wider text-background backdrop-blur-sm sm:px-4 sm:text-sm sm:tracking-[2px] lg:text-base">
              {t("badge")}
            </span>

            <div className="flex w-full flex-col gap-4 lg:gap-6">
              <h1
                id="hero-heading"
                className="font-display text-[clamp(2rem,4.5vw,2.75rem)] font-normal italic leading-[1.2] text-background"
              >
                {t("heading")}
              </h1>

              <p className="text-md leading-[1.6] text-background sm:text-lg">
                <strong className="font-bold">
                  {t("description.highlight")}
                </strong>{" "}
                {t("description.text")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-section-bg pt-6 font-hero sm:pt-8 lg:pt-10">
        <div className="container mx-auto px-4">
          <div className="mx-auto flex max-w-5xl flex-col gap-5">
            <HeroSearchForm />

            <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-4 sm:overflow-visible sm:px-0 lg:justify-between [&::-webkit-scrollbar]:hidden">
              {categories.map(({ id, href, icon: Icon }) => (
                <li key={id} className="shrink-0">
                  <Button href={href} variant="outline" size="md">
                    <Icon size={16} strokeWidth={1.5} className="text-accent" />
                    {t(`categories.${id}`)}
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 lg:mt-8">
            <TodayInMindelo events={todayEvents} />
          </div>
        </div>
      </div>
    </>
  );
}
