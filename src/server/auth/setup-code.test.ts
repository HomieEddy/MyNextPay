import { afterEach, describe, expect, it, vi } from "vitest";
import { codesMatch, setupCodeAccepted, setupCodeRequired } from "./setup-code";

afterEach(() => vi.unstubAllEnvs());

describe("setup code", () => {
  it("matches only the exact code", () => {
    expect(codesMatch("open-sesame", "open-sesame")).toBe(true);
    expect(codesMatch("open-sesame", "open-sesam")).toBe(false);
  });

  it("is not required when SETUP_CODE is unset", () => {
    vi.stubEnv("SETUP_CODE", "");
    expect(setupCodeRequired()).toBe(false);
    expect(setupCodeAccepted(null)).toBe(true);
  });

  it("must match SETUP_CODE when it is set", () => {
    vi.stubEnv("SETUP_CODE", "open-sesame");
    expect(setupCodeRequired()).toBe(true);
    expect(setupCodeAccepted(null)).toBe(false);
    expect(setupCodeAccepted("wrong")).toBe(false);
    expect(setupCodeAccepted(" open-sesame ")).toBe(true);
  });
});
