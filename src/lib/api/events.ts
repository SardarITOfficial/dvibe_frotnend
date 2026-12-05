import type { VibeEvent } from "@/mocks/vibeEvents";
import type { CityId } from "@/types/location";
import type { ApiEvent } from "@/types/event";
import { filterByCity } from "@/utils/location";
import {
  filterVibeEvents,
  mapApiEvent,
  type VibeTimeFilter,
} from "@/utils/vibe";

import { ApiError } from "./partnerClient";
import { fetchApi } from "./publicClient";

const EVENTS_LIMIT = 100;

export async function getVibeEvents(): Promise<VibeEvent[]> {
  const events = await fetchApi<ApiEvent[]>(
    `/events?upcoming=true&limit=${EVENTS_LIMIT}`,
  );

  return events
    .filter(({ status }) => status === "PUBLISHED")
    .map(mapApiEvent);
}

export async function getVibeEvent(
  id: string,
): Promise<VibeEvent | undefined> {
  try {
    const event = await fetchApi<ApiEvent>(`/events/${encodeURIComponent(id)}`);

    return event.status === "PUBLISHED" ? mapApiEvent(event) : undefined;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return undefined;
    }

    throw error;
  }
}

export async function getConfirmedEvents(
  city: CityId,
  time: VibeTimeFilter,
  today: string,
) {
  const events = await getVibeEvents();

  return filterVibeEvents(filterByCity(events, city), {
    category: "all",
    time,
    today,
  });
}