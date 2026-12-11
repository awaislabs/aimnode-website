import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type ContainerElement = "div" | "section" | "header" | "footer" | "main" | "nav";

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ContainerElement;
}

/** Horizontally centred, max-width page container with responsive gutters. */
export function Container({ as: Element = "div", className, ...props }: ContainerProps) {
  return (
    <Element
      className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  );
}
