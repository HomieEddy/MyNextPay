import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** True when `given` equals `expected`, compared in constant time. */
export function codesMatch(expected: string, given: string): boolean {
  return timingSafeEqual(digest(expected), digest(given));
}

/** First-run setup asks for SETUP_CODE when it is set, so a fresh public deploy can't be claimed by someone else. */
export function setupCodeRequired(): boolean {
  return Boolean(process.env.SETUP_CODE);
}

export function setupCodeAccepted(given: FormDataEntryValue | null): boolean {
  const expected = process.env.SETUP_CODE;
  if (!expected) return true;
  return typeof given === "string" && codesMatch(expected, given.trim());
}
