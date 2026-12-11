"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * App-wide Motion setup.
 * - `LazyMotion` + `domAnimation` loads only the animation features we use, and `strict`
 *   forces the lightweight `m.*` components (importing full `motion.*` throws in dev).
 * - `reducedMotion="user"` disables transform/layout animations when the OS asks for
 *   reduced motion, keeping opacity fades.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
