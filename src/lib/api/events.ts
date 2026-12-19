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

async function getPublishedApiEvents(
  restaurantId?: string,
): Promise<ApiEvent[]> {
  const params = new URLSearchParams({
    upcoming: "true",
    limit: String(EVENTS_LIMIT),
  });

  if (restaurantId) params.set("restaurantId", restaurantId);

  const events = await fetchApi<ApiEvent[]>(`/events?${params}`);

  return events.filter(({ status }) => status === "PUBLISHED");
}

export async function getVibeEvents(): Promise<VibeEvent[]> {
  const events = await getPublishedApiEvents();

  return events.map(mapApiEvent);
}

export async function getRestaurantEvents(
  restaurantId: string,
): Promise<VibeEvent[]> {
  try {
    const events = await getPublishedApiEvents(restaurantId);

    return events
      .filter((event) => event.restaurantId === restaurantId)
      .map(mapApiEvent);
  } catch {
    return [];
  }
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