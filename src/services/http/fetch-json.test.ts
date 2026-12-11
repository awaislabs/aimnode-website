import { z } from "zod";

import { fetchJson } from "./fetch-json";
import { HttpError } from "./http-error";

const schema = z.object({ id: z.number() });

function mockFetch(implementation: () => Promise<Response>) {
  const fetchMock = vi.fn(implementation);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("fetchJson", () => {
  it("returns validated data", async () => {
    mockFetch(async () => Response.json({ id: 1, extra: "ignored" }));

    await expect(fetchJson("https://api.example.com/x", { schema })).resolves.toEqual({ id: 1 });
  });

  it("sends a JSON Accept header and an abort signal", async () => {
    const fetchMock = mockFetch(async () => Response.json({ id: 1 }));

    await fetchJson("https://api.example.com/x", { schema, headers: { "X-Trace": "1" } });

    const init = fetchMock.mock.calls[0] as unknown as [URL, RequestInit];
    expect(init[1].headers).toEqual({ Accept: "application/json", "X-Trace": "1" });
    expect(init[1].signal).toBeInstanceOf(AbortSignal);
  });

  it("refuses plain HTTP to remote hosts", async () => {
    const fetchMock = mockFetch(async () => Response.json({ id: 1 }));

    await expect(fetchJson("http://api.example.com/x", { schema })).rejects.toBeInstanceOf(
      HttpError,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("raises a status error without leaking the URL query or body", async () => {
    mockFetch(async () => new Response("internal secret detail", { status: 500 }));

    const error = await fetchJson("https://api.example.com/x?token=abc", { schema }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({ kind: "status", status: 500 });
    expect((error as Error).message).not.toMatch(/token|secret/);
  });

  it("rejects responses that do not match the schema", async () => {
    mockFetch(async () => Response.json({ id: "not-a-number" }));

    await expect(fetchJson("https://api.example.com/x", { schema })).rejects.toMatchObject({
      kind: "invalid-response",
    });
  });

  it("reports timeouts distinctly", async () => {
    mockFetch(async () => {
      throw new DOMException("timed out", "TimeoutError");
    });

    await expect(fetchJson("https://api.example.com/x", { schema })).rejects.toMatchObject({
      kind: "timeout",
    });
  });
});
