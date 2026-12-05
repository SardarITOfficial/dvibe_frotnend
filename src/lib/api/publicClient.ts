import type { ApiEnvelope } from "@/types";

import { ApiError } from "./partnerClient";

const API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "https://api.dvibe.sardarit.cloud";

const REVALIDATE_SECONDS = 30;

export async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    throw new ApiError(response.status, body?.message ?? response.statusText);
  }

  const { data } = (await response.json()) as ApiEnvelope<T>;

  return data;
}