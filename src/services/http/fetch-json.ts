import "server-only";

import type { z } from "zod";

import { HttpError } from "./http-error";

const DEFAULT_TIMEOUT_MS = 10_000;

export interface FetchJsonOptions<TSchema extends z.ZodType> extends Omit<RequestInit, "signal"> {
  /** Schema the response body must satisfy. Untrusted upstream data is never used unvalidated. */
  schema: TSchema;
  /** Abort the request after this many milliseconds. */
  timeoutMs?: number;
}

/**
 * Server-side JSON client for third-party APIs. Enforces HTTPS (outside local development),
 * a timeout, and schema validation of the response. Error messages contain the host only,
 * never the full URL, query string, headers or response body, so secrets cannot leak into logs.
 *
 * Build each integration as a small service module on top of this function, e.g.
 * `src/services/<provider>/client.ts`, reading credentials from `serverEnv`.
 */
export async function fetchJson<TSchema extends z.ZodType>(
  url: string | URL,
  { schema, timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...init }: FetchJsonOptions<TSchema>,
): Promise<z.output<TSchema>> {
  const target = new URL(url);
  assertSecureProtocol(target);

  let response: Response;
  try {
    response = await fetch(target, {
      ...init,
      headers: { Accept: "application/json", ...headers },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const isTimeout = error instanceof DOMException && error.name === "TimeoutError";
    throw new HttpError(
      isTimeout ? "timeout" : "network",
      `${isTimeout ? "Request timed out" : "Network error"} calling ${target.host}`,
    );
  }

  if (!response.ok) {
    throw new HttpError(
      "status",
      `Unexpected status ${response.status} from ${target.host}`,
      response.status,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new HttpError(
      "invalid-response",
      `Non-JSON response from ${target.host}`,
      response.status,
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new HttpError(
      "invalid-response",
      `Response from ${target.host} did not match the expected schema`,
      response.status,
    );
  }

  return parsed.data;
}

function assertSecureProtocol(target: URL): void {
  const isLocalhost = target.hostname === "localhost" || target.hostname === "127.0.0.1";
  if (target.protocol === "https:" || (isLocalhost && target.protocol === "http:")) return;
  throw new HttpError("network", `Refusing insecure request to ${target.host}`);
}
