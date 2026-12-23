import PartnerPanel from "@/components/common/PartnerPanel";
import { Skeleton } from "@/components/ui/Skeleton";

export default function PartnerPhotosSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-12 w-40" />
      </div>
      <PartnerPanel title={<Skeleton className="h-6 w-20" />}>
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 rounded-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      </PartnerPanel>
      <PartnerPanel title={<Skeleton className="h-6 w-28" />}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="aspect-4/3 rounded-2xl" />
          ))}
        </div>
      </PartnerPanel>
    </div>
  );
}