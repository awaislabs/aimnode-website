"use client";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

/**
 * Route-level error boundary. Shows a generic message only: in production, Server
 * Component errors reach the client with a `digest` id instead of the real message.
 * The full error is logged server-side by Next.js; match it using the digest.
 */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  const digest = getDigest(error);

  return (
    <Container as="section" className="py-24">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-4 text-muted-foreground">Please try again in a moment.</p>
      {digest && (
        <p className="mt-2 font-mono text-xs text-muted-foreground">Reference: {digest}</p>
      )}
      <Button className="mt-8" onClick={retry}>
        Try again
      </Button>
    </Container>
  );
}

function getDigest(error: unknown): string | undefined {
  if (error instanceof Error && "digest" in error && typeof error.digest === "string") {
    return error.digest;
  }
  return undefined;
}
