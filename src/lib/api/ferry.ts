import type { FerrySailing, FerrySailingInput } from "@/types/ferry";

import { request } from "./partnerClient";
import { fetchApi } from "./publicClient";

const ADMIN_URL = "/admin/ferry-sailings";

export const getFerrySailings = () =>
  fetchApi<FerrySailing[]>("/ferry-sailings");

export const getAdminFerrySailings = () =>
  request<FerrySailing[]>({ url: ADMIN_URL, method: "GET" });

export const createFerrySailing = (input: FerrySailingInput) =>
  request<FerrySailing>({ url: ADMIN_URL, method: "POST", data: input });

export const updateFerrySailing = (id: string, input: FerrySailingInput) =>
  request<FerrySailing>({
    url: `${ADMIN_URL}/${id}`,
    method: "PATCH",
    data: input,
  });

export const deleteFerrySailing = (id: string) =>
  request<{ id: string }>({ url: `${ADMIN_URL}/${id}`, method: "DELETE" });