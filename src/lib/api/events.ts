import { VIBE_EVENTS } from "@/mocks/vibeEvents";
import type { CityId } from "@/types/location";
import { filterByCity } from "@/utils/location";
import { filterVibeEvents, type VibeTimeFilter } from "@/utils/vibe";

export async function getConfirmedEvents(
  city: CityId,
  time: VibeTimeFilter,
  today: string,
) {
  return filterVibeEvents(filterByCity(VIBE_EVENTS, city), {
    category: "all",
    time,
    today,
  });
}