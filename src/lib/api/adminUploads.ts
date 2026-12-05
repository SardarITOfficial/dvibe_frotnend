import { request } from "./partnerClient";

export function uploadAdminImage(file: File) {
  const body = new FormData();
  body.append("file", file);

  return request<{ url: string }>({
    url: "/admin/uploads",
    method: "POST",
    data: body,
  });
}