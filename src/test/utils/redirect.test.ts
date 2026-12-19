import { describe, expect, it } from "vitest";

import { buildLoginHref, getSafeNextPath } from "@/utils/redirect";

describe("getSafeNextPath", () => {
  it("should keep an internal path", () => {
    expect(getSafeNextPath("/restaurants/r1/reservation")).toBe(
      "/restaurants/r1/reservation",
    );
  });

  it.each(["https://evil.com", "//evil.com", "evil", "/\\evil.com"])(
    "should reject %s",
    (value) => {
      expect(getSafeNextPath(value)).toBe("/");
    },
  );

  it("should use the fallback when the path is missing", () => {
    expect(getSafeNextPath(undefined, "")).toBe("");
  });
});

describe("buildLoginHref", () => {
  it("should keep the destination in the query", () => {
    expect(buildLoginHref("/restaurants/r1/reservation")).toBe(
      "/login?next=%2Frestaurants%2Fr1%2Freservation",
    );
  });

  it("should link to plain login without a safe destination", () => {
    expect(buildLoginHref()).toBe("/login");
    expect(buildLoginHref("https://evil.com")).toBe("/login");
  });
});