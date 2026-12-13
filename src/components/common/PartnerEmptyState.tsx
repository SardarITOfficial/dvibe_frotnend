import type { ReactNode } from "react";

type PartnerEmptyStateProps = {
  message: string;
  action?: ReactNode;
};

export default function PartnerEmptyState({
  message,
  action,
}: PartnerEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border p-8 text-center">
      <p className="text-muted">{message}</p>
      {action}
    </div>
  );
}