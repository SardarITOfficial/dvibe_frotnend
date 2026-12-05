import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useAsyncResource } from "@/hooks/useAsyncResource";

describe("useAsyncResource", () => {
  it("loads data", async () => {
    const loader = vi.fn().mockResolvedValue("ok");
    const { result } = renderHook(() => useAsyncResource(loader));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toBe("ok");
    expect(result.current.hasError).toBe(false);
  });

  it("flags a failed load", async () => {
    const loader = vi.fn().mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useAsyncResource(loader));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.hasError).toBe(true);
  });
});