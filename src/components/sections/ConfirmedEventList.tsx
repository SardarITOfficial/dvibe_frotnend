import { useFormatter } from "next-intl";
import { FiClock, FiMapPin } from "react-icons/fi";

import { Link } from "@/lib/i18n/navigation";
import type { VibeEvent } from "@/mocks/vibeEvents";
import { VIBE_DATE_FORMAT, parseVibeDate } from "@/utils/vibe";

type ConfirmedEventListProps = {
  events: VibeEvent[];
  emptyLabel: string;
  labelledBy: string;
  showDate?: boolean;
};

export default function ConfirmedEventList({
  events,
  emptyLabel,
  labelledBy,
  showDate = false,
}: ConfirmedEventListProps) {
  const format = useFormatter();

  if (events.length === 0) {
    return <p className="text-sm text-muted sm:text-base">{emptyLabel}</p>;
  }

  return (
    <ul
      aria-labelledby={labelledBy}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {events.map(({ id, title, date, time, location, venue }) => (
        <li key={id}>
          <Link
            href={`/vibe/${id}`}
            className="flex h-full flex-col gap-2 rounded-2xl border border-border bg-background p-4 transition-opacity hover:opacity-80"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-accent">
              <FiClock size={14} aria-hidden className="shrink-0" />
              {showDate &&
                `${format.dateTime(parseVibeDate(date), VIBE_DATE_FORMAT)} · `}
              {time}
            </span>
            <span className="text-base font-semibold text-charcoal">
              {title}
            </span>
            <span className="flex items-center gap-2 text-sm text-muted">
              <FiMapPin size={14} aria-hidden className="shrink-0 text-sun" />
              {venue?.name ?? location}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}