import type { Transition, Variants } from "motion/react";

/**
 * Shared animation conventions. Use these instead of ad-hoc values so motion feels
 * consistent. Animate only `opacity` and `transform` (GPU-composited) to avoid layout work.
 */
export const DURATION = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
} as const;

/** Ease-out curve: quick start, gentle settle. */
export const EASE_OUT: Transition["ease"] = [0.16, 1, 0.3, 1];

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.base, ease: EASE_OUT } },
};
