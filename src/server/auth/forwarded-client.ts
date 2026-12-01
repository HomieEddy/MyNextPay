/**
 * The client address as seen by the reverse proxy in front of NextPay.
 * Proxies append to X-Forwarded-For, so the last entry is the one our proxy wrote;
 * earlier entries come from the visitor and can be forged to dodge the login limit.
 */
export function forwardedClient(header: string | null): string {
  const last = header?.split(",").at(-1)?.trim();
  return last || "unknown";
}
