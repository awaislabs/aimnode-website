import type { MetadataRoute } from "next";

import { clientEnv } from "@/lib/env/client";

/** Public routes for search engines. Add each new public page here. */
const PUBLIC_ROUTES = ["/"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((route) => ({
    url: new URL(route, clientEnv.siteUrl).toString(),
  }));
}
