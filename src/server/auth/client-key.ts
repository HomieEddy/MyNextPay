import "server-only";
import { headers } from "next/headers";
import { forwardedClient } from "./forwarded-client";

/** Identifies the visitor for rate limiting. Trusts proxy headers only when TRUST_PROXY=true. */
export async function clientKey(): Promise<string> {
  if (process.env.TRUST_PROXY !== "true") return "direct";
  return forwardedClient((await headers()).get("x-forwarded-for"));
}
