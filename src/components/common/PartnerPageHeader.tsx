import type { ReactNode } from "react";
import type { IconType } from "react-icons";

type PartnerPageHeaderProps = {
  icon: IconType;
  title: string;
  description: string;
  action?: ReactNode;
};

export default function PartnerPageHeader({
  icon: Icon,
  title,
  description,
  action,
}: PartnerPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <Icon size={32} aria-hidden className="mt-1 shrink-0 text-accent" />
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold text-ink">{title}</h1>
          <p className="text-muted">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}