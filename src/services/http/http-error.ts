/** Error raised by the HTTP client. Holds no response body, to avoid leaking upstream data. */
export class HttpError extends Error {
  public readonly status: number | undefined;
  public readonly kind: "network" | "timeout" | "status" | "invalid-response";

  constructor(kind: HttpError["kind"], message: string, status?: number) {
    super(message);
    this.name = "HttpError";
    this.kind = kind;
    this.status = status;
  }
}
