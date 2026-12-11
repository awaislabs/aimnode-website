import type { NextConfig } from "next";

import { buildSecurityHeaders } from "./src/config/security";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Do not advertise the framework in responses.
  poweredByHeader: false,
  reactStrictMode: true,

  // NOTE: `cacheComponents` / partial prerendering are intentionally OFF.
  // This project uses a strict nonce-based CSP (see src/proxy.ts), which requires every
  // page to render per request. A prerendered static shell cannot carry a per-request
  // nonce, so its inline scripts would be blocked. See docs/security.md before changing.

  images: {
    // Add `remotePatterns` only for trusted origins when remote images are needed.
    formats: ["image/avif", "image/webp"],
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders({ isProduction }),
      },
    ];
  },
};

export default nextConfig;
