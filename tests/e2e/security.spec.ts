import { expect, test } from "@playwright/test";

test.describe("security headers", () => {
  test("pages send a strict nonce-based CSP and hardening headers", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();

    expect(response.status()).toBe(200);
    expect(headers["content-security-policy"]).toMatch(
      /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/,
    );
    expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["strict-transport-security"]).toContain("max-age=");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("each request receives a different nonce", async ({ request }) => {
    const nonceOf = async () =>
      (await request.get("/")).headers()["content-security-policy"]?.match(/'nonce-([^']+)'/)?.[1];

    expect(await nonceOf()).not.toBe(await nonceOf());
  });

  test("the page loads with no CSP violations or console errors", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    expect(problems).toEqual([]);
  });
});
