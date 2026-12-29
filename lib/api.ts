export function api(path: string, options: RequestInit = {}) {
  const base =
    process.env.API_BASE_URL ||
    (process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL + "/api/v1"
      : undefined);
  if (!base) throw Error("Configure API_BASE_URL");
  return fetch(base.replace(/\/$/, "") + path, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
}
