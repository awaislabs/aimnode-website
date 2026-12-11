import { connection } from "next/server";

/** Liveness probe for load balancers and uptime monitors. Exposes no internal details. */
export async function GET(): Promise<Response> {
  await connection();
  return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
