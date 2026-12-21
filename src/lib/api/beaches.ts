import type { Beach } from "@/mocks/beaches";
import type { AdminBeach } from "@/types/beach";

import { fetchApi } from "./publicClient";

type ApiBeach = Omit<AdminBeach, "status" | "sortOrder">;

export async function getBeaches(): Promise<Beach[]> {
  const beaches = await fetchApi<ApiBeach[]>("/beaches");

  return beaches.map(({ description, ...beach }) => ({
    ...beach,
    ...(description ? { description } : {}),
  }));
}