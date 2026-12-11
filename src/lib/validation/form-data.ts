import type { z } from "zod";

import type { Result } from "@/types/result";

/** Field name → list of user-safe error messages. */
export type FieldErrors = Record<string, string[]>;

/**
 * Validates a `FormData` payload (e.g. from a Server Action) against a Zod object schema.
 * Only keys declared in the schema are read, so unexpected fields are ignored. File
 * uploads are rejected here; handle them with a dedicated, size-limited schema.
 */
export function parseFormData<TSchema extends z.ZodObject>(
  schema: TSchema,
  formData: FormData,
): Result<z.output<TSchema>, FieldErrors> {
  const raw: Record<string, string | undefined> = {};

  for (const key of Object.keys(schema.shape)) {
    const value = formData.get(key);
    raw[key] = typeof value === "string" ? value : undefined;
  }

  const parsed = schema.safeParse(raw);
  if (parsed.success) return { success: true, data: parsed.data };

  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path.join(".") || "_form";
    (errors[field] ??= []).push(issue.message);
  }

  return { success: false, error: errors };
}
