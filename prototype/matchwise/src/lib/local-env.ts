import "server-only";

import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

function hostnameOf(value: string | null) {
  if (!value) return null;
  try {
    return new URL(value.includes("://") ? value : `http://${value}`).hostname;
  } catch {
    return null;
  }
}

export function isLocalRequest(request: Request) {
  if (process.env.VERCEL) return false;
  const host = hostnameOf(request.headers.get("host"));
  if (!host || !LOCAL_HOSTS.has(host)) return false;
  const origin = request.headers.get("origin");
  if (origin && !LOCAL_HOSTS.has(hostnameOf(origin) ?? "")) return false;
  const forwarded = hostnameOf(request.headers.get("x-forwarded-host"));
  if (forwarded && !LOCAL_HOSTS.has(forwarded)) return false;
  return true;
}

function envFile() {
  return path.join(process.cwd(), ".env.local");
}

export function writeLocalEnv(values: Record<string, string | null>) {
  const file = envFile();
  const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n") : [];
  const keys = new Set(Object.keys(values));
  const kept = lines.filter((line) => {
    const key = line.split("=")[0]?.trim();
    return !(key && keys.has(key));
  });
  while (kept.length && kept[kept.length - 1] === "") kept.pop();
  for (const [key, value] of Object.entries(values)) {
    if (value === null) {
      delete process.env[key];
    } else {
      kept.push(`${key}=${value.replace(/[\r\n]/g, "")}`);
      process.env[key] = value;
    }
  }
  writeFileSync(file, `${kept.join("\n")}\n`, { mode: 0o600 });
  try {
    chmodSync(file, 0o600);
  } catch {
  }
}
