import { api } from "@/lib/api";
import { requestLog } from "@/lib/log";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const log = requestLog(req);
  log.info("Checking API");
  let up = false;
  try {
    const r = await api("/resources?page=1&limit=1&q=", {
      headers: { "x-correlation-id": log.bindings().correlationId },
    });
    up = r.ok && Array.isArray((await r.json()).data);
  } catch {}
  const status = up ? 200 : 503;
  log.info({ status }, "Health check complete");
  return Response.json(
    {
      status: up ? "healthy" : "unhealthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? "up" : "down" },
    },
    { status },
  );
}
