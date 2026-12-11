import { z } from "zod";

/**
 * Reusable field schemas for user input. Always validate on the server, even when the
 * same schema also runs in the browser for UX. React escapes rendered text, so these
 * schemas focus on shape, length limits and stripping invisible control characters.
 */

// C0/C1 control characters except tab, line feed and carriage return.

const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

export function stripControlCharacters(value: string): string {
  return value.replace(CONTROL_CHARACTERS, "");
}

/** Trimmed single-line text with control characters removed. */
export function singleLineText({ min = 1, max }: { min?: number; max: number }) {
  return z
    .string()
    .transform((value) =>
      stripControlCharacters(value)
        .replace(/[\r\n\t]+/g, " ")
        .trim(),
    )
    .pipe(z.string().min(min).max(max));
}

/** Trimmed multi-line text with control characters removed and line endings normalised. */
export function multiLineText({ min = 1, max }: { min?: number; max: number }) {
  return z
    .string()
    .transform((value) => stripControlCharacters(value).replace(/\r\n?/g, "\n").trim())
    .pipe(z.string().min(min).max(max));
}

/** RFC-compatible email, lower-cased, max 254 chars (RFC 5321 limit). */
export const emailField = z.string().trim().toLowerCase().pipe(z.email().max(254));
