import "server-only";

import { XAI_BASE_URL } from "@/lib/env";

export type GrokCheck = "ok" | "missing" | "invalid" | "unreachable";

let cache: { fingerprint: string; result: GrokCheck; at: number } | null = null;
const TEN_MINUTES = 10 * 60 * 1000;

function fingerprint(key: string) {
  return `${key.length}:${key.slice(-4)}`;
}

export async function checkGrokKey(key: string | undefined | null): Promise<GrokCheck> {
  const value = key?.trim();
  if (!value) return "missing";
  try {
    const response = await fetch(`${XAI_BASE_URL}/models`, {
      headers: { Authorization: `Bearer ${value}` },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (response.ok) return "ok";
    if ([400, 401, 403].includes(response.status)) return "invalid";
    return "unreachable";
  } catch {
    return "unreachable";
  }
}

export async function grokStatus(): Promise<GrokCheck> {
  const key = process.env.XAI_API_KEY?.trim();
  if (!key) return "missing";
  const print = fingerprint(key);
  if (cache && cache.fingerprint === print && Date.now() - cache.at < TEN_MINUTES) {
    return cache.result;
  }
  const result = await checkGrokKey(key);
  cache = { fingerprint: print, result, at: Date.now() };
  return result;
}

export function forgetGrokStatus() {
  cache = null;
}
