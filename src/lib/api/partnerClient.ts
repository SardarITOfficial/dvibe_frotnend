import axios, { AxiosError, type AxiosRequestConfig } from "axios";

import type { ApiEnvelope } from "@/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const client = axios.create({ baseURL: "/api" });

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await client.request<ApiEnvelope<T>>(config);
    return data.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new ApiError(
        error.response?.status ?? 0,
        error.response?.data?.message ?? error.message,
      );
    }
    throw error;
  }
}