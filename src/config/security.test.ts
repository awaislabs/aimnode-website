import { buildContentSecurityPolicy, buildSecurityHeaders, generateNonce } from "./security";

function directive(policy: string, name: string): string | undefined {
  return policy.split("; ").find((entry) => entry.startsWith(`${name} `) || entry === name);
}

describe("buildContentSecurityPolicy", () => {
  it("allows only nonce-bearing scripts in production", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDevelopment: false });

    expect(directive(policy, "script-src")).toBe(
      "script-src 'self' 'nonce-abc123' 'strict-dynamic'",
    );
    expect(policy).not.toContain("unsafe-eval");
    expect(directive(policy, "script-src")).not.toContain("unsafe-inline");
  });

  it("locks down framing, plugins, base URI and form targets", () => {
    const policy = buildContentSecurityPolicy({ nonce: "n", isDevelopment: false });

    expect(directive(policy, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(policy, "object-src")).toBe("object-src 'none'");
    expect(directive(policy, "base-uri")).toBe("base-uri 'self'");
    expect(directive(policy, "form-action")).toBe("form-action 'self'");
    expect(directive(policy, "upgrade-insecure-requests")).toBeDefined();
  });

  it("requires a nonce for style elements in production", () => {
    const policy = buildContentSecurityPolicy({ nonce: "n", isDevelopment: false });

    expect(directive(policy, "style-src-elem")).toBe("style-src-elem 'self' 'nonce-n'");
  });

  it("relaxes only what React needs in development", () => {
    const policy = buildContentSecurityPolicy({ nonce: "n", isDevelopment: true });

    expect(directive(policy, "script-src")).toContain("'unsafe-eval'");
    expect(directive(policy, "upgrade-insecure-requests")).toBeUndefined();
  });
});

describe("generateNonce", () => {
  it("returns unique base64 values with 128 bits of entropy", () => {
    const nonces = new Set(Array.from({ length: 50 }, generateNonce));

    expect(nonces.size).toBe(50);
    for (const nonce of nonces) {
      expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    }
  });
});

describe("buildSecurityHeaders", () => {
  const toMap = (isProduction: boolean) =>
    new Map(buildSecurityHeaders({ isProduction }).map(({ key, value }) => [key, value]));

  it("sets baseline hardening headers", () => {
    const headers = toMap(false);

    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
  });

  it("adds HSTS only in production", () => {
    expect(toMap(false).has("Strict-Transport-Security")).toBe(false);
    expect(toMap(true).get("Strict-Transport-Security")).toBe(
      "max-age=63072000; includeSubDomains",
    );
  });
});
