import { logger, redact } from "./logger";

describe("redact", () => {
  it("masks sensitive keys at any depth", () => {
    expect(
      redact({
        user: { email: "a@b.co", password: "hunter2" },
        headers: { Authorization: "Bearer x", "x-api-key": "k" },
        items: [{ token: "t" }],
      }),
    ).toEqual({
      user: { email: "a@b.co", password: "[REDACTED]" },
      headers: { Authorization: "[REDACTED]", "x-api-key": "[REDACTED]" },
      items: [{ token: "[REDACTED]" }],
    });
  });

  it("drops stack traces from errors", () => {
    expect(redact(new TypeError("boom"))).toEqual({ name: "TypeError", message: "boom" });
  });

  it("stops at a maximum depth", () => {
    const deep = { a: { b: { c: { d: { e: { f: { g: 1 } } } } } } };
    expect(JSON.stringify(redact(deep))).toContain("[Truncated]");
  });
});

describe("logger", () => {
  it("writes structured JSON without secrets", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    logger.error("Payment failed", { orderId: "o1", apiKey: "secret-value" });

    const entry = JSON.parse(String(spy.mock.calls[0]?.[0])) as Record<string, unknown>;
    expect(entry).toMatchObject({
      level: "error",
      message: "Payment failed",
      context: { orderId: "o1", apiKey: "[REDACTED]" },
    });
    expect(JSON.stringify(entry)).not.toContain("secret-value");
  });

  it("skips messages below the configured level", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => undefined);

    logger.debug("noisy detail");

    expect(spy).not.toHaveBeenCalled();
  });
});
