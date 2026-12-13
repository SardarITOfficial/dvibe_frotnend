import type { ReactNode } from "react";
import Image from "next/image";

type StaffLoginCardProps = {
  badge: string;
  badgeIcon: ReactNode;
  title: string;
  description: string;
  panelTitle: string;
  panelDescription: string;
  children: ReactNode;
};

export default function StaffLoginCard({
  badge,
  badgeIcon,
  title,
  description,
  panelTitle,
  panelDescription,
  children,
}: StaffLoginCardProps) {
  return (
    <section
      aria-labelledby="staff-login-heading"
      className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-background shadow-md lg:grid-cols-2"
    >
      <div className="relative hidden min-h-128 lg:block">
        <Image
          src="/image/cta/mindelo-bay.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 512px, 0px"
          className="object-cover"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-background_deep/90 via-background_deep/40 to-background_deep/10"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-8 text-background">
          <p className="text-2xl font-bold">{panelTitle}</p>
          <p className="text-sm text-background/80">{panelDescription}</p>
        </div>
      </div>

      <div className="flex flex-col justify-center gap-8 p-6 sm:p-10">
        <div className="flex flex-col gap-4">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
            {badgeIcon}
            {badge}
          </span>
          <div className="flex flex-col gap-2">
            <h1
              id="staff-login-heading"
              className="text-3xl font-bold leading-[1.125] text-ink"
            >
              {title}
            </h1>
            <p className="text-base text-muted">{description}</p>
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}