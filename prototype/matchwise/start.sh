#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

SUPABASE_CLI_VERSION="3.4.0"
PORT="${IE_TRABAJO_PORT:-3847}"

say() { printf '\n==> %s\n' "$*"; }
fail() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

command -v node >/dev/null 2>&1 || fail "Node.js is not installed. Install Node 22 or newer from https://nodejs.org"
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
NODE_MINOR=$(node -p 'process.versions.node.split(".")[1]')
[ "$NODE_MAJOR" -ge 20 ] || fail "Node $NODE_MAJOR is too old. Install Node 22 or newer."

if ! command -v pnpm >/dev/null 2>&1; then
  if command -v corepack >/dev/null 2>&1; then
    say "pnpm not found. Turning it on with corepack."
    corepack enable >/dev/null 2>&1 || true
  fi
fi
if command -v pnpm >/dev/null 2>&1; then
  PNPM=(pnpm)
else
  say "Using pnpm through npx."
  PNPM=(npx --yes pnpm@10.33.4)
fi

if [ ! -d node_modules ] || [ pnpm-lock.yaml -nt node_modules/.modules.yaml ]; then
  say "Installing packages"
  "${PNPM[@]}" install --frozen-lockfile
fi

ENV_FILE=.env.local
touch "$ENV_FILE"

set_env() { # set_env KEY VALUE  (replaces the line or adds it)
  local key="$1" value="$2" tmp
  tmp=$(mktemp)
  grep -v -E "^${key}=" "$ENV_FILE" > "$tmp" || true
  printf '%s=%s\n' "$key" "$value" >> "$tmp"
  mv "$tmp" "$ENV_FILE"
}
get_env() { grep -E "^$1=" "$ENV_FILE" | tail -n1 | cut -d= -f2- || true; }

if [ -z "$(get_env SESSION_SECRET)" ]; then
  if command -v openssl >/dev/null 2>&1; then
    SECRET=$(openssl rand -hex 32)
  else
    SECRET=$(node -e 'console.log(require("crypto").randomBytes(32).toString("hex"))')
  fi
  set_env SESSION_SECRET "$SECRET"
fi

SUPABASE=()
if command -v supabase >/dev/null 2>&1; then
  SUPABASE=(supabase)
else
  SUPABASE=(npx --yes "supabase@${SUPABASE_CLI_VERSION}")
fi

use_sqlite() {
  if [ "$NODE_MAJOR" -lt 22 ] || { [ "$NODE_MAJOR" -eq 22 ] && [ "$NODE_MINOR" -lt 13 ]; }; then
    fail "The local SQLite fallback needs Node 22.13 or newer (you have $(node -v)). Update Node, or start Docker."
  fi
  say "Using a local SQLite file (.data/ie-trabajo.sqlite). Searches are saved on this computer."
  if [ "$(get_env IE_TRABAJO_REMOTE_SUPABASE)" != "1" ]; then
    for key in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY; do
      tmp=$(mktemp); grep -v -E "^${key}=" "$ENV_FILE" > "$tmp" || true; mv "$tmp" "$ENV_FILE"
    done
  fi
  set_env IE_TRABAJO_LOCAL_DB sqlite
  mkdir -p .data
}

start_local_supabase() {
  say "Docker is running. Starting local Supabase (the first time can take a few minutes)."
  if ! "${SUPABASE[@]}" start \
      -x studio,imgproxy,mailpit,edge-runtime,logflare,vector,realtime,storage-api,supavisor,postgres-meta; then
    echo "WARNING: 'supabase start' failed (see the lines above)." >&2
    return 1
  fi

  say "Applying migrations in supabase/migrations"
  if ! "${SUPABASE[@]}" migration up --local; then
    echo "WARNING: could not apply the migration." >&2
    return 1
  fi

  local status api_url anon service
  status=$("${SUPABASE[@]}" status -o env 2>/dev/null || true)
  pick() { printf '%s\n' "$status" | grep -E "^$1=" | head -n1 | cut -d= -f2- | tr -d '"'; }
  api_url=$(pick API_URL)
  anon=$(pick ANON_KEY); [ -n "$anon" ] || anon=$(pick PUBLISHABLE_KEY)
  service=$(pick SERVICE_ROLE_KEY); [ -n "$service" ] || service=$(pick SECRET_KEY)
  if [ -z "$api_url" ] || [ -z "$service" ]; then
    echo "WARNING: could not read the local Supabase URL and keys from 'supabase status'." >&2
    return 1
  fi
  case "$api_url" in
    http://127.0.0.1:*|http://localhost:*) ;;
    *) echo "WARNING: Supabase URL is not local ($api_url)." >&2; return 1 ;;
  esac

  set_env NEXT_PUBLIC_SUPABASE_URL "$api_url"
  set_env NEXT_PUBLIC_SUPABASE_ANON_KEY "$anon"
  set_env SUPABASE_URL "$api_url"
  set_env SUPABASE_SERVICE_ROLE_KEY "$service"
  set_env IE_TRABAJO_REMOTE_SUPABASE 0
  set_env IE_TRABAJO_LOCAL_DB supabase
  echo "Local Supabase is ready at $api_url. Searches are saved there."
}

if [ "$(get_env IE_TRABAJO_REMOTE_SUPABASE)" = "1" ]; then
  say "Using your own Supabase project from .env.local (saved in the onboarding)."
elif [ "${IE_TRABAJO_FORCE_SQLITE:-}" != "1" ] && command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  if ! start_local_supabase; then
    say "Local Supabase did not start. Falling back to SQLite so the app still runs."
    use_sqlite
  fi
else
  say "Docker is not running (or IE_TRABAJO_FORCE_SQLITE=1 was set)."
  use_sqlite
fi

say "Starting IE Trabajo at http://127.0.0.1:${PORT}"
echo "Open that address in your browser. Press Ctrl+C to stop."
exec "${PNPM[@]}" exec next dev -p "$PORT" -H 127.0.0.1
