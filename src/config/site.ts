import type { NavItem } from "@/types/navigation";

interface SiteConfig {
  /** Brand name used in the header, footer and page titles. */
  name: string;
  /** Default meta description. Leave undefined until approved copy exists. */
  description?: string;
  /** Primary navigation. Add items as pages are built. */
  navigation: readonly NavItem[];
}

/**
 * Single source of truth for site-wide business content.
 * TODO(content): confirm the brand name and add approved description and navigation.
 */
export const siteConfig: SiteConfig = {
  name: "AimNode",
  navigation: [],
};
