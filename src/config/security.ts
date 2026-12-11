/**
 * Central security policy. Pure functions only (no Next.js imports) so they can be
 * used from `next.config.ts`, `src/proxy.ts`, and unit tests alike.
 *
 * When adding a third-party service (analytics, embeds, fonts CDN, API), extend the
 * relevant directive in `CSP_SOURCES` deliberately and document why in the PR.
 */

export interface SecurityHeader {
  key: string;
  value: string;
}

interface ContentSecurityPolicyOptions {
  nonce: string;
  isDevelopment: boolean;
}

/** Extra origins allowed per directive. Keep empty until an integration is configured. */
const CSP_SOURCES = {
  connect: [] as string[],
  img: [] as string[],
  frame: [] as string[],
} as const;

/**
 * Builds a strict, nonce-based Content Security Policy.
 *
 * - Scripts: only those carrying the per-request nonce (Next.js applies it automatically),
 *   plus scripts they load (`'strict-dynamic'`). Inline scripts injected by an attacker are blocked.
 * - Styles: `<style>`/`<link>` elements need the nonce. Inline `style=""` attributes are
 *   allowed because React and Motion render them during SSR; style-attribute injection is a
 *   far lower risk than script injection. Browsers without CSP3 `style-src-elem` support fall
 *   back to `style-src`, which allows inline styles.
 * - Development adds `'unsafe-eval'`, which React needs for debugging only.
 */
export function buildContentSecurityPolicy({
  nonce,
  isDevelopment,
}: ContentSecurityPolicyOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "style-src-elem": ["'self'", ...(isDevelopment ? ["'unsafe-inline'"] : [`'nonce-${nonce}'`])],
    "style-src-attr": ["'unsafe-inline'"],
    "img-src": ["'self'", "blob:", "data:", ...CSP_SOURCES.img],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...CSP_SOURCES.connect, ...(isDevelopment ? ["ws:"] : [])],
    "frame-src": CSP_SOURCES.frame.length > 0 ? [...CSP_SOURCES.frame] : ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "manifest-src": ["'self'"],
    "worker-src": ["'self'", "blob:"],
  };

  const policy = Object.entries(directives)
    .map(([directive, sources]) => `${directive} ${sources.join(" ")}`)
    .join("; ");

  return isDevelopment ? policy : `${policy}; upgrade-insecure-requests`;
}

/** Generates a cryptographically random, base64-encoded nonce (Web Crypto, Edge-safe). */
export function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

/**
 * Static security headers applied to every response (pages, API routes, static assets)
 * via `next.config.ts`. The CSP is NOT here: it needs a per-request nonce, so it is set
 * in `src/proxy.ts`.
 */
export function buildSecurityHeaders({
  isProduction,
}: {
  isProduction: boolean;
}): SecurityHeader[] {
  const headers: SecurityHeader[] = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Legacy clickjacking protection for browsers that ignore CSP `frame-ancestors`.
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];

  if (isProduction) {
    // Only honoured by browsers over HTTPS. Do NOT add `preload` until every subdomain
    // is HTTPS-only and you have submitted the domain to hstspreload.org.
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains",
    });
  }

  return headers;
}
