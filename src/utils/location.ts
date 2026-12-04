import { CITY_IDS, DEFAULT_CITY } from "@/constants/locations";
import type { CityId } from "@/types/location";

export function parseCity(value: string | string[] | undefined): CityId {
  const city = Array.isArray(value) ? value[0] : value;

  return CITY_IDS.find((id) => id === city) ?? DEFAULT_CITY;
}

export function filterByCity<T extends { city: CityId }>(
  items: readonly T[],
  city: CityId,
): T[] {
  return items.filter((item) => item.city === city);
}