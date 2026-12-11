"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

import { fadeInUp } from "./presets";

interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before animating, for simple staggering. */
  delay?: number;
  className?: string;
}

/**
 * Fades content in as it scrolls into view, once. Keep server-rendered content as
 * `children` so only this thin wrapper ships as client JavaScript.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <m.div
      className={className}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay }}
    >
      {children}
    </m.div>
  );
}
