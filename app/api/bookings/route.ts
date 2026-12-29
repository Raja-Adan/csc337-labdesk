import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
import { api } from "@/lib/api";
import { requestLog } from "@/lib/log";
async function handle(req: NextRequest) {
  const log = requestLog(req);
  log.info("Bookings request");
  const token = await getToken({ req });
  function finish(data: unknown, status: number) {
    log.info({ status }, "Bookings response");
    return Response.json(data, { status });
  }
  if (!token) return finish({ message: "Sign in first." }, 401);
  if (token.role !== "student")
    return finish({ message: "Students only." }, 403);
  if (
    req.method === "POST" &&
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return finish({ message: "Expected JSON." }, 415);
  try {
    const r = await api(req.method === "GET" ? "/bookings/mine" : "/bookings", {
      method: req.method,
      body: req.method === "GET" ? undefined : await req.text(),
      headers: {
        Authorization: "Bearer " + token.accessToken,
        "x-correlation-id": log.bindings().correlationId,
      },
    });
    return finish(await r.json(), r.status);
  } catch {
    return finish({ message: "Booking service unavailable." }, 502);
  }
}
export { handle as GET, handle as POST };
