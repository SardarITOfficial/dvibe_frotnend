import { describe, expect, it } from "vitest";

import { partnerEventSchema } from "@/validations/partnerEvent.schema";

const valid = {
  title: "Live night",
  location: "Mindelo",
  eventDate: "2026-12-20",
  startTime: "20:00",
  capacity: "",
};

describe("partnerEventSchema", () => {
  it("accepts an event without capacity", () => {
    expect(partnerEventSchema.isValidSync(valid)).toBe(true);
  });

  it("accepts a whole-number capacity", () => {
    expect(partnerEventSchema.isValidSync({ ...valid, capacity: "40" })).toBe(
      true,
    );
  });

  it("rejects a missing title", () => {
    expect(partnerEventSchema.isValidSync({ ...valid, title: " " })).toBe(
      false,
    );
  });

  it("rejects a missing date or start time", () => {
    expect(partnerEventSchema.isValidSync({ ...valid, eventDate: "" })).toBe(
      false,
    );
    expect(partnerEventSchema.isValidSync({ ...valid, startTime: "" })).toBe(
      false,
    );
  });

  it("rejects zero, decimal and non-numeric capacity", () => {
    for (const capacity of ["0", "2.5", "abc"]) {
      expect(partnerEventSchema.isValidSync({ ...valid, capacity })).toBe(
        false,
      );
    }
  });
});