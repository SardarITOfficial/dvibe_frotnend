import { describe, expect, it } from "vitest";

import { partnerLoginSchema } from "@/validations/partnerLogin.schema";

describe("partnerLoginSchema", () => {
  it("accepts a valid email and any non-empty password", () => {
    expect(
      partnerLoginSchema.isValidSync({ email: "owner@dvibe.cv", password: "x" }),
    ).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(
      partnerLoginSchema.isValidSync({ email: "nope", password: "x" }),
    ).toBe(false);
  });

  it("rejects an empty password", () => {
    expect(
      partnerLoginSchema.isValidSync({ email: "owner@dvibe.cv", password: "" }),
    ).toBe(false);
  });
});