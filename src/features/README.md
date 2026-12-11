# Features

One folder per business feature (for example `services`, `case-studies`, `contact`).
A feature owns everything specific to it; anything reused by two or more features moves
to `src/components`, `src/lib`, or `src/services`.

```
src/features/<feature>/
  components/        # Feature UI (Server Components by default)
  actions.ts         # Server Actions ("use server"), validate input with schemas.ts
  schemas.ts         # Zod schemas shared by the form (UX) and the action (security)
  queries.ts         # Server-side data access for this feature
  types.ts           # Feature-only types
  index.ts           # Public API: the only file other code imports from
```

Rules

- Routes in `src/app` compose features; features never import from `src/app`.
- Features do not import each other's internals. Import only from `@/features/<name>`.
- Create only the files a feature actually needs.
