import { z } from "zod";

/**
 * Public environment variables. These are inlined into the browser bundle at build time,
 * so they must never contain secrets. Each variable must be referenced literally
 * (`process.env.NEXT_PUBLIC_X`) for Next.js to inline it.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .url({ protocol: /^https?$/ })
    .transform((value) => value.replace(/\/+$/, ""))
    .optional(),
});

const parsed = clientEnvSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
});

if (!parsed.success) {
  // Report variable names only, never values.
  const invalidKeys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
  throw new Error(`Invalid public environment variables: ${invalidKeys}`);
}

const DEVELOPMENT_SITE_URL = "http://localhost:3000";

export const clientEnv = {
  /** Canonical site origin without trailing slash. Falls back to localhost outside production. */
  siteUrl: parsed.data.NEXT_PUBLIC_SITE_URL ?? DEVELOPMENT_SITE_URL,
  isSiteUrlConfigured: parsed.data.NEXT_PUBLIC_SITE_URL !== undefined,
} as const;
