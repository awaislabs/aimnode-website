# Architecture

## Principles

1. **Server first.** Components are React Server Components unless they need state, effects,
   browser APIs or animation. Client Components are small leaves (`"use client"`), and receive
   server-rendered content as `children` where possible.
2. **Feature-oriented.** Business features live in `src/features/<name>`. Shared code moves to
   a shared folder only when a second consumer appears.
3. **One direction of dependencies.** No circular imports (enforced by `import/no-cycle`).
4. **Validate at every boundary.** Environment variables, form input and third-party API
   responses are parsed with Zod before use.
5. **Secrets stay on the server.** Server-only modules import `server-only`, so any import from
   a Client Component fails the build.

## Folder structure

```
.
├── .github/                 CI workflow and Dependabot config
├── docs/                    Architecture, security and component guidelines
├── public/                  Static assets served as-is (images, icons, documents)
├── src/
│   ├── app/                 Routes, layouts and route-level UI (App Router)
│   │   ├── api/health/      Liveness endpoint
│   │   ├── layout.tsx       Root layout: fonts, metadata, providers, skip link
│   │   ├── page.tsx         Home page
│   │   ├── error.tsx        Route error boundary (generic message + digest)
│   │   ├── global-error.tsx Root-layout error boundary
│   │   ├── not-found.tsx    404 page
│   │   ├── robots.ts        robots.txt (blocks indexing unless production URL is set)
│   │   └── sitemap.ts       sitemap.xml
│   ├── components/
│   │   ├── ui/              Generic, presentational building blocks (Button, Container, SkipLink)
│   │   ├── layout/          Site chrome (SiteHeader, SiteFooter)
│   │   └── motion/          MotionProvider, Reveal, shared animation presets
│   ├── config/              Site config (brand, navigation) and security policy
│   ├── features/            Feature modules (see features/README.md)
│   ├── hooks/               Shared client hooks (see hooks/README.md)
│   ├── lib/
│   │   ├── env/             Validated environment access (client.ts / server.ts)
│   │   ├── utils/           Small pure helpers (cn)
│   │   ├── validation/      Reusable Zod field schemas and FormData parsing
│   │   └── logger.ts        Server-only structured logger with redaction
│   ├── services/            Integrations with external systems
│   │   └── http/            Server-only JSON client (timeout, HTTPS, schema validation)
│   ├── styles/              globals.css, design tokens, font setup
│   ├── types/               Shared TypeScript types
│   └── proxy.ts             Per-request CSP nonce (Next.js Proxy, formerly Middleware)
├── tests/
│   ├── e2e/                 Playwright specs (run against a production build)
│   ├── integration/         Vitest tests across modules (e.g. proxy + security config)
│   └── setup/               Test setup files
├── next.config.ts           Static security headers, image and Turbopack config
├── eslint.config.mjs        Lint rules
├── vitest.config.mts        Unit/component test config
└── playwright.config.ts     End-to-end test config
```

Unit and component tests are colocated with their source (`button.tsx` → `button.test.tsx`).

## Dependency rules

```
app  →  features  →  components / services / lib / config / types
                       components  →  lib / config / types
                       services    →  lib / types
                       lib         →  types
```

- `src/app` composes; it holds no business logic.
- `components/ui` knows nothing about business content.
- `lib` and `types` never import from `components`, `features` or `app`.

## Rendering model

Every page is rendered per request (`await connection()` in the root layout). This is required
by the strict nonce-based Content Security Policy: a prerendered page cannot carry a
per-request nonce. Consequences:

- No static HTML caching at a CDN. Static assets (`/_next/static`, images, fonts) are still
  cached long-term.
- `cacheComponents` / partial prerendering is turned off.
- Keep page rendering cheap: fetch data in parallel, cache external API calls with `fetch`
  cache options, and avoid heavy work in layouts.

The choice was made on 2026-12-11, prioritising security. To switch to static rendering
later, see "Changing the CSP model" in [security.md](./security.md).

## Styling and design tokens

- Raw values live in `src/styles/tokens.css` as `--token-*` variables (light and dark).
- `src/styles/globals.css` maps them to Tailwind theme colours (`bg-background`,
  `text-muted-foreground`, `border-border`, `bg-accent`, ...).
- Components use semantic utilities only, never hex values. Rebranding = editing tokens.
- Current token values and the Geist typeface are neutral placeholders until the brand
  design system is defined.

## Animation

- `MotionProvider` (root layout) wraps the app in `LazyMotion` (`domAnimation`, strict) and
  `MotionConfig reducedMotion="user"`.
- Use `m.*` components (not `motion.*`) inside the provider. Strict mode errors if you forget.
- Reuse presets from `components/motion/presets.ts`. Animate `opacity` and `transform` only.
- `Reveal` is the standard scroll-in effect. Add a new wrapper only when it is reused.

## Adding things

| Need                         | Where                                                                       |
| ---------------------------- | --------------------------------------------------------------------------- |
| New page                     | `src/app/<route>/page.tsx`, add to `sitemap.ts` and `siteConfig.navigation` |
| Business feature             | `src/features/<name>/`                                                      |
| Reusable UI primitive        | `src/components/ui/`                                                        |
| Third-party API              | `src/services/<provider>/` on top of `fetchJson`, secrets via `serverEnv`   |
| Secret                       | `src/lib/env/server.ts` + `.env.example` + README table                     |
| Third-party script or origin | `src/config/security.ts` (`CSP_SOURCES`) + nonce on `<Script>`              |
