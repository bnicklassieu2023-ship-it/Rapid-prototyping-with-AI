// A small per-address limit so one visitor cannot make the server fetch
// every job board in a loop. In memory: it resets on restart, and on Vercel
// each server instance keeps its own count. Good enough for a test session,
// not for production.

const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

export function allow(key: string, limit: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) hits.clear();
  return true;
}

export function clientKey(request: Request): string {
  // Used only for the limit above, never stored.
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
