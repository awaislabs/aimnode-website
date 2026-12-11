# AimNode Website

Production foundation for the AimNode IT services and product engineering website.
It provides the architecture, security baseline, design-token setup, animation conventions
and quality tooling. Business content and visual design are intentionally not included yet.

## Tech stack

| Area            | Choice                                                       |
| --------------- | ------------------------------------------------------------ |
| Framework       | Next.js 16 (App Router, Turbopack)                           |
| UI              | React 19, TypeScript 5.9 (strict)                            |
| Styling         | Tailwind CSS 4 with semantic design tokens                   |
| Animation       | Motion for React (`motion/react`) with `LazyMotion`          |
| Validation      | Zod 4                                                        |
| Quality         | ESLint 10, Prettier 3, Vitest 5, Testing Library, Playwright |
| Package manager | npm                                                          |

## Requirements

- Node.js 22 or newer (`.nvmrc` pins 22)
- npm 10 or newer

## Getting started

```bash
nvm use                      # optional, selects Node 22
npm ci                       # install exact locked dependencies
cp .env.example .env.local   # then fill in values
npm run dev                  # http://localhost:3000
```

## Environment variables

See [`.env.example`](./.env.example). Never commit real values: every `.env*` file except
the example is git-ignored.

| Variable               | Scope                      | Required   | Purpose                                                                                                                              |
| ---------------------- | -------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | Public (in browser bundle) | Production | Canonical origin for metadata, sitemap and robots. If unset, falls back to `http://localhost:3000` and `robots.txt` blocks indexing. |
| `LOG_LEVEL`            | Server only                | No         | `debug`, `info` (default), `warn` or `error`.                                                                                        |

Rules:

- `NEXT_PUBLIC_*` values are inlined into JavaScript at **build** time and are readable by anyone. Never put secrets there.
- Server secrets are declared and validated in `src/lib/env/server.ts`, which is guarded by `server-only`.
- Public variables are declared and validated in `src/lib/env/client.ts`.

## Scripts

| Command                           | What it does                                                              |
| --------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                     | Development server with hot reload                                        |
| `npm run build`                   | Production build                                                          |
| `npm run start`                   | Serve the production build                                                |
| `npm run lint` / `lint:fix`       | ESLint (type safety, a11y, import order, cycle detection, security rules) |
| `npm run format` / `format:check` | Prettier (with Tailwind class sorting)                                    |
| `npm run typecheck`               | Generate route types, then `tsc --noEmit`                                 |
| `npm run test`                    | Unit, component and integration tests (Vitest)                            |
| `npm run test:watch`              | Vitest in watch mode                                                      |
| `npm run test:coverage`           | Tests with V8 coverage report in `coverage/`                              |
| `npm run test:e2e:install`        | Download the Playwright Chromium browser (once)                           |
| `npm run test:e2e`                | Builds, starts the production server and runs Playwright                  |
| `npm run audit:deps`              | Fails on high or critical dependency vulnerabilities                      |
| `npm run check`                   | Format check, lint, type-check, tests and build in one go                 |

If Playwright cannot download its browser (for example behind a proxy), point it at an
installed Chrome: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chrome npm run test:e2e`.

## Build and deployment

```bash
npm ci
npm run check
NEXT_PUBLIC_SITE_URL=https://www.example.com npm run build
npm run start            # listens on PORT (default 3000)
```

- The app needs a **Node.js server** (`next start`, a container, or a platform such as Vercel). It cannot be a static export, because every page renders per request to carry the CSP nonce.
- Set `NEXT_PUBLIC_SITE_URL` **before** `npm run build`; it is baked into the build.
- Serve only over HTTPS. Terminate TLS at your load balancer or platform and redirect HTTP to HTTPS there.
- Health check: `GET /api/health` returns `{"status":"ok"}`.
- Roll back by redeploying the previous build artifact or image. The app holds no state.

See [docs/security.md](./docs/security.md) for the infrastructure protections required in production.

## Documentation

- [Architecture and folder structure](./docs/architecture.md)
- [Security guidelines](./docs/security.md)
- [Component development guidelines](./docs/component-guidelines.md)

## Continuous integration

`.github/workflows/ci.yml` runs audit, format, lint, type-check, unit and end-to-end tests on
every pull request. `.github/dependabot.yml` opens weekly dependency update PRs. Both take
effect once the project is pushed to GitHub.
