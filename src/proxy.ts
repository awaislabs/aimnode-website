import { type NextRequest, NextResponse } from "next/server";

import { buildContentSecurityPolicy, generateNonce } from "@/config/security";

/**
 * Runs before every page request. Generates a per-request nonce and sets a strict
 * Content-Security-Policy. Next.js reads the nonce from the request CSP header and applies
 * it to its own scripts automatically. Read it in Server Components with
 * `(await headers()).get("x-nonce")` when adding a third-party `<Script>`.
 */
export function proxy(request: NextRequest): NextResponse {
  const nonce = generateNonce();
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === "development",
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);

  return response;
}

export const config = {
  matcher: [
    {
      // Skip API routes, static files, image optimisation, and metadata files:
      // they do not render HTML and do not need a nonce.
      source: "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
