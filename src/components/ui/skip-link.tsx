import { cn } from "@/lib/utils/cn";

interface SkipLinkProps {
  /** Id of the main content element, without `#`. */
  targetId: string;
  className?: string;
}

/** Lets keyboard and screen-reader users bypass repeated navigation. Visible on focus only. */
export function SkipLink({ targetId, className }: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className={cn(
        "sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50",
        "focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow",
        className,
      )}
    >
      Skip to main content
    </a>
  );
}
