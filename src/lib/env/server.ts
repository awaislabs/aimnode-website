import "server-only";

import { z } from "zod";

/**
 * Server-only environment variables. Importing this module from a Client Component fails
 * the build (`server-only`), so secrets cannot leak into the browser bundle.
 *
 * Add new secrets here with validation. Never prefix a secret with `NEXT_PUBLIC_`.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function loadServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    LOG_LEVEL: process.env.LOG_LEVEL || undefined,
  });

  if (!parsed.success) {
    // Report variable names only, never values.
    const invalidKeys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Invalid server environment variables: ${invalidKeys}`);
  }

  return parsed.data;
}

export const serverEnv: ServerEnv = loadServerEnv();
