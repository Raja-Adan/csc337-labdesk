import pino from "pino";
const logger = pino({ base: undefined });
export function requestLog(req: Request) {
  return logger.child({
    correlationId: req.headers.get("x-correlation-id") || crypto.randomUUID(),
    path: new URL(req.url).pathname,
    method: req.method,
  });
}
