# Security guidelines

This document describes what the application enforces, what it does **not** cover, and the
rules for keeping it that way. No configuration makes an application perfectly secure;
these controls reduce risk and must be combined with the infrastructure protections below.

## Implemented controls

### HTTP headers

| Header                         | Value                                                          | Where                                             |
| ------------------------------ | -------------------------------------------------------------- | ------------------------------------------------- |
| `Content-Security-Policy`      | Strict, nonce-based (see below)                                | `src/proxy.ts`, built in `src/config/security.ts` |
| `Strict-Transport-Security`    | `max-age=63072000; includeSubDomains` (production only)        | `next.config.ts`                                  |
| `X-Content-Type-Options`       | `nosniff`                                                      | `next.config.ts`                                  |
| `Referrer-Policy`              | `strict-origin-when-cross-origin`                              | `next.config.ts`                                  |
| `X-Frame-Options`              | `DENY` (legacy fallback for `frame-ancestors`)                 | `next.config.ts`                                  |
| `Permissions-Policy`           | Camera, microphone, geolocation, payment, USB, topics disabled | `next.config.ts`                                  |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                                  | `next.config.ts`                                  |
| `Cross-Origin-Resource-Policy` | `same-origin`                                                  | `next.config.ts`                                  |
| `X-Powered-By`                 | removed (`poweredByHeader: false`)                             | `next.config.ts`                                  |

HSTS `preload` is deliberately not set. Add it only after every subdomain is HTTPS-only and
the domain is submitted to hstspreload.org; it is hard to undo.

### Content Security Policy

- A new 128-bit random nonce is generated for every page request in `src/proxy.ts`.
- `script-src 'self' 'nonce-…' 'strict-dynamic'`: only scripts carrying the nonce (Next.js adds
  it automatically) and scripts they load can run. Injected inline scripts are blocked.
- `style-src-elem` requires the nonce for `<style>` elements in production.
  `style-src-attr 'unsafe-inline'` allows inline `style=""` attributes, which React and Motion
  render during SSR. Style-attribute injection is low risk compared to script injection.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`,
  `frame-src 'none'`, `upgrade-insecure-requests`.
- Development only: `'unsafe-eval'` (React debugging) and `ws:` (hot reload).
- Unit, integration and E2E tests assert the policy, nonce uniqueness, and that the home page
  loads with zero CSP violations.

**Adding a third-party service** (analytics, chat widget, embedded video, external API):

1. Add the exact origin to the matching list in `CSP_SOURCES` in `src/config/security.ts`.
2. Load scripts with `next/script` and pass `nonce={(await headers()).get("x-nonce") ?? undefined}`.
3. Run `npm run test:e2e` to confirm there are no CSP violations.
4. Never add `'unsafe-inline'` or `'unsafe-eval'` to `script-src` in production.

**Changing the CSP model.** If static rendering becomes more important than a strict CSP:
remove `src/proxy.ts` and the `connection()` call in `src/app/layout.tsx`, move the CSP into
`buildSecurityHeaders` with `script-src 'self' 'unsafe-inline'`, and consider enabling
`cacheComponents`. This weakens XSS protection; record the decision.

### Input validation and XSS

- React escapes all rendered text. `dangerouslySetInnerHTML` is banned by ESLint
  (`react/no-danger`). If rich HTML is ever required, sanitise it server-side with a vetted
  library and add a reasoned, reviewed exception.
- All untrusted input is validated **on the server** with Zod
  (`src/lib/validation`). Field helpers trim, strip control characters and enforce length
  limits. `parseFormData` reads only declared fields, ignoring unexpected ones (prevents mass
  assignment) and rejecting files.
- `eval`, `new Function` and implied eval are banned by ESLint.

### CSRF

- There are no cookies or authenticated sessions yet, so there is no CSRF target today.
- Server Actions only accept `POST` and Next.js compares the `Origin` header with the host,
  rejecting cross-site calls. Do not add origins to `serverActions.allowedOrigins` unless needed.
- Custom Route Handlers that change state must accept only `POST`/`PUT`/`PATCH`/`DELETE`, verify
  the `Origin` header, and (once sessions exist) use `SameSite=Lax` or `Strict` cookies.

### Cookies (when introduced)

Set `httpOnly: true`, `secure: true` (production), `sameSite: "lax"` (or `"strict"`),
`path: "/"`, and the shortest sensible `maxAge`. Never store secrets or personal data in
client-readable cookies or `localStorage`.

### Secrets and environment variables

- Secrets are server-only. Declare them in `src/lib/env/server.ts` (imports `server-only`).
- Never prefix a secret with `NEXT_PUBLIC_`: those values are embedded in browser JavaScript.
- Env validation errors report variable **names**, never values.
- `.env*` files are git-ignored; only `.env.example` (names only) is committed.
- Store production secrets in your hosting platform's secret manager, not in files.

### Outbound requests

`src/services/http/fetch-json.ts` (server-only) enforces HTTPS for remote hosts, a timeout,
and schema validation of responses. Errors include only the host, never query strings,
headers or bodies.

### Error handling and logging

- In production, Server Component error messages are replaced by Next.js with a digest. The
  error UI shows only a generic message and the digest for support correlation.
- `src/lib/logger.ts` writes structured JSON and redacts keys that look sensitive (password,
  token, secret, api key, authorization, cookie, session, card…). Redaction is a safety net:
  still never log request bodies, headers or personal data. `console.*` is banned elsewhere.

### Dependencies

- `package-lock.json` is committed; CI installs with `npm ci`.
- `npm run audit:deps` fails on high/critical advisories and runs in CI.
- Dependabot proposes weekly updates. Review changelogs before merging majors.
- Add a dependency only with a clear need; prefer the platform and existing packages.

## Not covered by the application: required infrastructure

| Area                    | Requirement                                                                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TLS                     | HTTPS only, TLS 1.2+, HTTP → HTTPS redirect at the edge. HSTS only takes effect over HTTPS.                                                                    |
| DDoS and bots           | A CDN/WAF (e.g. your platform's firewall, Cloudflare, AWS WAF) in front of the app.                                                                            |
| Rate limiting           | Required before any public form or API is added. Implement at the edge/WAF or with a shared store (e.g. Redis); in-memory limits do not work across instances. |
| Bot protection on forms | Add a CAPTCHA/turnstile-style challenge plus a honeypot when forms are introduced. CSP must allow its origin.                                                  |
| Secrets                 | Platform secret manager, least-privilege API keys, rotation on staff changes.                                                                                  |
| Monitoring              | Error tracking and uptime monitoring (`/api/health`), alerting on 5xx spikes. Check the provider's data-handling terms; its origin must be added to the CSP.   |
| Logging                 | Ship JSON logs to a central store with retention limits; restrict access.                                                                                      |
| Backups                 | Not applicable today (stateless). Required once a database or CMS is added.                                                                                    |
| Access control          | MFA on GitHub, hosting, DNS and domain registrar accounts; branch protection on `main`.                                                                        |
| DNS                     | Registrar lock, DNSSEC where supported, CAA records restricting certificate issuers.                                                                           |
| Compliance              | Privacy policy and cookie consent before adding analytics or tracking (GDPR/other local law as applicable; legal review required).                             |

## Known limitations

- Per-request rendering means no CDN caching of HTML; capacity must be planned accordingly.
- `style-src-attr 'unsafe-inline'` permits inline style attributes (needed by React/Motion SSR).
- Browsers without CSP Level 3 support fall back to `style-src 'unsafe-inline'` for styles.
  Script protection is unaffected.
- Content inside `Reveal` starts at opacity 0 until JavaScript loads; users with JavaScript
  disabled will not see it. Do not wrap critical content (e.g. the primary heading) if
  no-JS support becomes a requirement.

## Reporting

Review this document whenever a new integration, form, cookie or authentication feature is
added. Run `npm run audit:deps` and `npm run test:e2e` before every release.
