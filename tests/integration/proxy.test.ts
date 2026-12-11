import { NextRequest } from "next/server";

import { config, proxy } from "@/proxy";

function cspNonce(policy: string | null): string | undefined {
  return policy?.match(/'nonce-([^']+)'/)?.[1];
}

describe("proxy", () => {
  it("sets a CSP whose nonce matches the x-nonce request header", () => {
    const response = proxy(new NextRequest("http://localhost/"));

    const policy = response.headers.get("Content-Security-Policy");
    const forwardedNonce = response.headers.get("x-middleware-request-x-nonce");

    expect(policy).toContain("script-src 'self' 'nonce-");
    expect(cspNonce(policy)).toBeDefined();
    expect(forwardedNonce).toBe(cspNonce(policy));
  });

  it("issues a fresh nonce per request", () => {
    const first = proxy(new NextRequest("http://localhost/"));
    const second = proxy(new NextRequest("http://localhost/"));

    expect(cspNonce(first.headers.get("Content-Security-Policy"))).not.toBe(
      cspNonce(second.headers.get("Content-Security-Policy")),
    );
  });

  it("skips static assets and API routes", () => {
    const [matcher] = config.matcher;
    const pattern = new RegExp(`^${matcher?.source}$`);

    expect(pattern.test("/")).toBe(true);
    expect(pattern.test("/about")).toBe(true);
    expect(pattern.test("/_next/static/chunk.js")).toBe(false);
    expect(pattern.test("/api/health")).toBe(false);
  });
});
