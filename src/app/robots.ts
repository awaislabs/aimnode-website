import type { MetadataRoute } from "next";

import { clientEnv } from "@/lib/env/client";

/**
 * Allows indexing only when a production site URL is configured, so preview and
 * staging deployments are not indexed by accident.
 */
export default function robots(): MetadataRoute.Robots {
  const allowIndexing = process.env.NODE_ENV === "production" && clientEnv.isSiteUrlConfigured;

  if (!allowIndexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${clientEnv.siteUrl}/sitemap.xml`,
  };
}
