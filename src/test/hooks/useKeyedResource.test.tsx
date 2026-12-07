import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useKeyedResource } from "@/hooks/useKeyedResource";

describe("useKeyedResource", () => {
  it("loads data for the key", async () => {
    const load = vi.fn().mockResolvedValue("a");
    const { result } = renderHook(() => useKeyedResource("one", load));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toBe("a");
  });

  it("keeps previous data while a new key loads", async () => {
    const load = vi.fn().mockResolvedValueOnce("a").mockResolvedValueOnce("b");
    const { result, rerender } = renderHook(
      ({ key }) => useKeyedResource(key, load),
      { initialProps: { key: "one" } },
    );

    await waitFor(() => expect(result.current.data).toBe("a"));

    rerender({ key: "two" });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBe("a");

    await waitFor(() => expect(result.current.data).toBe("b"));
  });

  it("reports an error when loading fails", async () => {
    const load = vi.fn().mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useKeyedResource("one", load));

    await waitFor(() => expect(result.current.hasError).toBe(true));
  });
});