# Component development guidelines

## Where a component goes

| Component                                         | Location                                                              |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| Generic, content-free primitive used in 2+ places | `src/components/ui/`                                                  |
| Site chrome (header, footer, navigation)          | `src/components/layout/`                                              |
| Animation building block                          | `src/components/motion/`                                              |
| Used only by one feature                          | `src/features/<feature>/components/`                                  |
| Used only by one route                            | Next to the route, in a `_components/` folder (private, not routable) |

Start local. Promote to `components/ui` only on the second real use.

## Rules

1. **Server Component by default.** Add `"use client"` only for state, effects, event
   handlers, browser APIs or animation. Keep client components as small leaves and pass
   server-rendered content as `children`.
2. **One responsibility, small files.** If a component needs scrolling to understand,
   split it. Extract logic into plain functions (testable without rendering).
3. **Typed props.** Export a `Props` interface; extend native element attributes
   (`ButtonHTMLAttributes<HTMLButtonElement>`) instead of re-declaring them. No `any`.
4. **Minimal props.** Prefer composition (`children`) over configuration flags. Avoid
   boolean props that switch between unrelated layouts: make two components.
5. **Styling.** Tailwind utilities with semantic tokens only (`bg-background`, not
   `bg-white`). Accept `className` and merge with `cn()` so callers can adjust layout.
   Variants are lookup maps (`VARIANT_CLASSES`), not nested ternaries.
6. **Links vs buttons.** Navigation uses `next/link` (`<a>`); actions use `<button>`.
   Style links as buttons with `buttonStyles()`; never put a link inside a button.
7. **Images.** Always `next/image` with explicit `width`/`height` (or `fill` + `sizes`) and
   meaningful `alt` (`alt=""` for decorative images). Use `priority` only for the LCP image.
8. **No `dangerouslySetInnerHTML`.** Banned by lint. See docs/security.md.
9. **Heavy client code.** Load below-the-fold interactive widgets with `next/dynamic`.

## Accessibility checklist

- Semantic elements first (`button`, `nav`, `main`, `section` with heading, lists).
- Every interactive element is reachable and operable by keyboard, with a visible focus
  style (global `:focus-visible` ring is provided; do not remove outlines).
- Icon-only controls have an accessible name (`aria-label`).
- Form inputs have a `<label>`; errors are linked via `aria-describedby` and announced.
- Colour contrast meets WCAG 2.2 AA (4.5:1 text, 3:1 large text and UI) in light and dark.
- One `h1` per page; heading levels do not skip.
- Touch targets at least 24×24 px (44×44 recommended).

## Animation checklist

- Use `m.*` components and presets from `components/motion/presets.ts`.
- Animate `opacity` and `transform` only; never `width`, `height`, `top` or `left`.
- Keep durations between 150 ms and 600 ms; no animation should delay the user.
- Reduced motion is handled globally (`MotionConfig reducedMotion="user"`); verify any
  custom animation with the OS setting on.
- No scroll hijacking, no infinite decorative loops.

## Testing

- Colocate tests: `button.tsx` → `button.test.tsx`.
- Query by role and accessible name (`getByRole("button", { name: "Save" })`), not by class.
- Test behaviour (keyboard, disabled state, output), not implementation details.
- Add a Playwright test for each new critical user journey.
