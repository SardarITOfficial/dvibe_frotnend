import { Skeleton } from "@/components/ui/Skeleton";

export default function PartnerListSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-12 w-40" />
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-6">
        <Skeleton className="h-6 w-36" />
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-16" />
        ))}
      </div>
    </div>
  );
}