import { afterEach, describe, it, expect, vi } from "vitest";

import { ApiError } from "@/lib/api/partnerClient";
import { fetchApi } from "@/lib/api/publicClient";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("fetchApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("should return the data of the response envelope", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse({ success: true, message: "ok", data: [{ id: "1" }] }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchApi("/events")).resolves.toEqual([{ id: "1" }]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/events$/),
      expect.anything(),
    );
  });

  it("should throw an ApiError with the status and message", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ success: false, message: "Event not found" }, 404),
        ),
    );

    const error = await fetchApi("/events/nope").catch((caught) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: "Event not found" });
  });
});