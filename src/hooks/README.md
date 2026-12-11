# Shared hooks

Client-side React hooks reused by **two or more** components live here, one hook per file
(`use-<name>.ts`) with a colocated test (`use-<name>.test.ts`).

A hook used by a single component or feature stays next to that component. Prefer
Server Components where possible: a hook always implies client-side JavaScript.

For reduced-motion detection use Motion's `useReducedMotion` from `motion/react`; do not
write a custom one.
