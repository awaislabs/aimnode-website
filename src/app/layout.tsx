import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import { connection } from "next/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SkipLink } from "@/components/ui/skip-link";
import { siteConfig } from "@/config/site";
import { clientEnv } from "@/lib/env/client";
import { cn } from "@/lib/utils/cn";
import { fontMono, fontSans } from "@/styles/fonts";

const MAIN_CONTENT_ID = "main-content";

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.siteUrl),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  ...(siteConfig.description ? { description: siteConfig.description } : {}),
  applicationName: siteConfig.name,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Render per request: the strict CSP nonce from src/proxy.ts cannot be applied to
  // pages prerendered at build time. See docs/security.md.
  await connection();

  return (
    <html lang="en" className={cn(fontSans.variable, fontMono.variable)}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink targetId={MAIN_CONTENT_ID} />
        <MotionProvider>
          <SiteHeader />
          <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
