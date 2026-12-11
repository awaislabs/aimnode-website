import { Geist, Geist_Mono } from "next/font/google";

/**
 * Fonts are downloaded at build time and self-hosted by Next.js: no runtime request to
 * Google, no layout shift (size-adjusted fallbacks), and CSP `font-src 'self'` is enough.
 * Geist is the framework default and a placeholder until the brand typeface is chosen.
 */
export const fontSans = Geist({
  variable: "--font-sans-family",
  subsets: ["latin"],
  display: "swap",
});

export const fontMono = Geist_Mono({
  variable: "--font-mono-family",
  subsets: ["latin"],
  display: "swap",
});
