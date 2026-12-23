import Image from "next/image";
import { useFormatter } from "next-intl";
import { FiClock, FiMapPin } from "react-icons/fi";

import { Link } from "@/lib/i18n/navigation";
import type { VibeEvent } from "@/mocks/vibeEvents";
import {
  VIBE_DATE_FORMAT,
  formatVibeSchedule,
  getVibeLocation,
  parseVibeDate,
} from "@/utils/vibe";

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

  const getSchedule = (event: VibeEvent) => {
    if (showDate) {
      return formatVibeSchedule(event, (value) =>
        format.dateTime(parseVibeDate(value), VIBE_DATE_FORMAT),
      );
    }

    return event.endTime ? `${event.time} – ${event.endTime}` : event.time;
  };

  return (
    <ul
      aria-labelledby={labelledBy}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {events.map((event) => (
        <li key={event.id}>
          <Link
            href={`/vibe/${event.id}`}
            className="flex h-full items-start gap-3 rounded-2xl border border-border bg-background p-3 transition-opacity hover:opacity-80"
          >
            <span className="relative size-20 shrink-0 overflow-hidden rounded-xl">
              <Image
                src={event.image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="flex items-center gap-2 text-sm font-semibold text-accent">
                <FiClock size={14} aria-hidden className="shrink-0" />
                {getSchedule(event)}
              </span>
              <span className="text-base font-semibold text-charcoal">
                {event.title}
              </span>
              <span className="flex items-center gap-2 text-sm text-muted">
                <FiMapPin size={14} aria-hidden className="shrink-0 text-sun" />
                {getVibeLocation(event)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}