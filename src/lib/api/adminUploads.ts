import { request } from "./partnerClient";

const ORIGIN_PATTERN = /^https?:\/\/[^/]+/i;

export async function uploadAdminImage(file: File) {
  const body = new FormData();
  body.append("file", file);

  const { url } = await request<{ url: string }>({
    url: "/admin/uploads",
    method: "POST",
    data: body,
  });

  // Keep same-origin paths so images load through the /uploads rewrite.
  return { url: url.replace(ORIGIN_PATTERN, "") };
}