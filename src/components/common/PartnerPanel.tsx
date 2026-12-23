import type { ReactNode } from "react";

type PartnerPanelProps = {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
};

export default function PartnerPanel({
  title,
  action,
  children,
}: PartnerPanelProps) {
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-5">
      {(title || action) && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {title && <h2 className="text-xl font-bold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}