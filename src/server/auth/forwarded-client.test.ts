import { describe, expect, it } from "vitest";
import { forwardedClient } from "./forwarded-client";

describe("forwardedClient", () => {
  it("uses the address the proxy appended, not ones the visitor sent", () => {
    expect(forwardedClient("1.2.3.4, 203.0.113.9")).toBe("203.0.113.9");
  });

  it("reads a single address", () => {
    expect(forwardedClient("203.0.113.9")).toBe("203.0.113.9");
  });

  it("falls back when the header is missing or empty", () => {
    expect(forwardedClient(null)).toBe("unknown");
    expect(forwardedClient(" ")).toBe("unknown");
  });
});
