import type { SunsetSpot } from "@/mocks/sunsetSpots";
import type { ApiSunsetSpot } from "@/types/sunset";

import { fetchApi } from "./publicClient";

function mapApiSunsetSpot({
  id,
  name,
  description,
  location,
  bestTime,
  image,
  mapUrl,
}: ApiSunsetSpot): SunsetSpot {
  return {
    id,
    name,
    location,
    bestTime,
    image,
    mapUrl,
    ...(description ? { description } : {}),
  };
}

export async function getSunsetSpots(): Promise<SunsetSpot[]> {
  const spots = await fetchApi<ApiSunsetSpot[]>("/sunset-spots");

  return spots.map(mapApiSunsetSpot);
}