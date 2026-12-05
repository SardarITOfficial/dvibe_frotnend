import { beforeEach, describe, it, expect, vi } from "vitest";

import { fetchApi } from "@/lib/api/publicClient";
import { getSunsetSpots } from "@/lib/api/sunsetSpots";

vi.mock("@/lib/api/publicClient", () => ({ fetchApi: vi.fn() }));

const fetchApiMock = vi.mocked(fetchApi);

const spot = {
  id: "laginha-beach",
  name: "Laginha Beach",
  description: null,
  location: "Laginha",
  bestTime: "18:15",
  image: "/image/sunset/laginha.avif",
  mapUrl: "https://maps.example.com",
};

describe("getSunsetSpots", () => {
  beforeEach(() => {
    fetchApiMock.mockReset();
  });

  it("should request the sunset spots and map them", async () => {
    fetchApiMock.mockResolvedValue([spot]);

    const spots = await getSunsetSpots();

    expect(fetchApiMock).toHaveBeenCalledWith("/sunset-spots");
    expect(spots).toEqual([
      {
        id: "laginha-beach",
        name: "Laginha Beach",
        location: "Laginha",
        bestTime: "18:15",
        image: "/image/sunset/laginha.avif",
        mapUrl: "https://maps.example.com",
      },
    ]);
  });

  it("should keep a description when the spot has one", async () => {
    fetchApiMock.mockResolvedValue([{ ...spot, description: "Quiet cove" }]);

    const [mapped] = await getSunsetSpots();

    expect(mapped.description).toBe("Quiet cove");
  });
});