import Image from "next/image";

import { Skeleton } from "@/components/ui/Skeleton";

export default function PartnerShellSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="min-h-screen bg-section-bg lg:flex"
    >
      <aside
        aria-hidden
        className="hidden h-screen w-64 shrink-0 flex-col gap-6 bg-navy p-5 lg:flex"
      >
        <Image
          src="/logo_light.png"
          alt=""
          width={160}
          height={56}
          priority
          className="h-12 w-auto self-start"
        />
        <div className="flex animate-pulse flex-col gap-3">
          {Array.from({ length: 7 }, (_, index) => (
            <div key={index} className="h-11 rounded-xl bg-background/10" />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          aria-hidden
          className="flex h-16 items-center justify-between bg-navy px-4 sm:px-6 lg:h-28 lg:justify-end lg:px-8"
        >
          <Image
            src="/logo_light.png"
            alt=""
            width={120}
            height={40}
            priority
            className="h-9 w-auto lg:hidden"
          />
          <div className="size-10 animate-pulse rounded-full bg-background/10" />
        </header>

        <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-full max-w-xs" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}