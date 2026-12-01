import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "./server/auth/session-cookie";

const PUBLIC_PATHS = ["/login", "/onboarding", "/api/health", "/offline"];

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/** Quick check only: no cookie means sign in. Pages still verify the session. */
export function proxy(request: NextRequest) {
  if (isPublic(request.nextUrl.pathname) || request.cookies.has(SESSION_COOKIE))
    return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|sw.js|icons/).*)",
  ],
};
