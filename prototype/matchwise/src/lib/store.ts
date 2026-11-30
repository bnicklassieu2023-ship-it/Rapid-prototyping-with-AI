import "server-only";

import { mkdirSync } from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

export type StoreKind = "supabase-local" | "supabase-own" | "sqlite-local" | "none";

export type RunRow = {
  owner_id: string;
  kind: "student" | "qa";
  qa_case: string | null;
  answers: unknown;
  status: "ok" | "empty";
  weights: unknown;
  jobs: unknown;
  citations: unknown;
  dropped_unsourced: number;
  search_note: string | null;
  model: string;
};

export type SavedRun = RunRow & { id: string; created_at: string };

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]", "host.docker.internal"]);

function localSupabaseUrl() {
  const raw = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (LOCAL_HOSTS.has(url.hostname)) return raw;
    return ownSupabase() && url.protocol === "https:" ? raw : null;
  } catch {
    return null;
  }
}

function ownSupabase() {
  return process.env.IE_TRABAJO_REMOTE_SUPABASE === "1";
}

function serviceKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

export function storeKind(): StoreKind {
  if (localSupabaseUrl() && serviceKey()) return ownSupabase() ? "supabase-own" : "supabase-local";
  if (process.env.IE_TRABAJO_LOCAL_DB === "sqlite" && !process.env.VERCEL) return "sqlite-local";
  return "none";
}

function supabaseAdmin() {
  const url = localSupabaseUrl();
  const key = serviceKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

type SqliteDb = {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...params: unknown[]): unknown;
    all(...params: unknown[]): Record<string, unknown>[];
  };
};

let sqliteDb: SqliteDb | null = null;

function sqlitePath() {
  return path.join(process.cwd(), ".data", "ie-trabajo.sqlite");
}

function sqlite(): SqliteDb {
  if (sqliteDb) return sqliteDb;
  const getBuiltin = (process as unknown as { getBuiltinModule?: (id: string) => unknown })
    .getBuiltinModule;
  const mod = getBuiltin?.("node:sqlite") as
    | { DatabaseSync: new (file: string) => SqliteDb }
    | undefined;
  if (!mod?.DatabaseSync) {
    throw new Error("node:sqlite is not available. Use Node 22.13 or newer.");
  }
  const file = sqlitePath();
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new mod.DatabaseSync(file);

  db.exec(`
    create table if not exists runs (
      id text primary key,
      owner_id text not null,
      created_at text not null,
      kind text not null check (kind in ('student', 'qa')),
      qa_case text,
      answers text not null,
      status text not null check (status in ('ok', 'empty')),
      weights text not null,
      jobs text not null,
      citations text not null default '[]',
      dropped_unsourced integer not null default 0,
      search_note text,
      model text not null
    );
    create index if not exists runs_owner_created_idx on runs (owner_id, created_at desc);
  `);
  sqliteDb = db;
  return db;
}

export async function storeHealth(): Promise<{ kind: StoreKind; ok: boolean }> {
  const kind = storeKind();
  if (kind === "none") return { kind, ok: false };
  try {
    if (kind === "supabase-local" || kind === "supabase-own") {
      const client = supabaseAdmin();
      if (!client) return { kind, ok: false };
      const { error } = await client.from("runs").select("id", { head: true, count: "exact" });
      return { kind, ok: !error };
    }
    sqlite().prepare("select count(*) as n from runs").all();
    return { kind, ok: true };
  } catch {
    return { kind, ok: false };
  }
}

export async function insertRun(row: RunRow): Promise<boolean> {
  const kind = storeKind();
  if (kind === "supabase-local" || kind === "supabase-own") {
    const client = supabaseAdmin();
    if (!client) return false;
    const { error } = await client.from("runs").insert(row);
    if (error) console.error("Local Supabase insert failed", error.message);
    return !error;
  }
  if (kind === "sqlite-local") {
    try {
      sqlite()
        .prepare(
          `insert into runs (id, owner_id, created_at, kind, qa_case, answers, status, weights, jobs, citations, dropped_unsourced, search_note, model)
           values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          crypto.randomUUID(),
          row.owner_id,
          new Date().toISOString(),
          row.kind,
          row.qa_case,
          JSON.stringify(row.answers),
          row.status,
          JSON.stringify(row.weights),
          JSON.stringify(row.jobs),
          JSON.stringify(row.citations ?? []),
          row.dropped_unsourced,
          row.search_note,
          row.model,
        );
      return true;
    } catch (error) {
      console.error("Local SQLite insert failed", error instanceof Error ? error.message : error);
      return false;
    }
  }
  return false;
}

export async function listRuns(ownerId: string, limit = 20): Promise<SavedRun[] | null> {
  const kind = storeKind();
  if (kind === "supabase-local" || kind === "supabase-own") {
    const client = supabaseAdmin();
    if (!client) return null;
    const { data, error } = await client
      .from("runs")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false })
      .limit(limit);
    return error ? null : (data as SavedRun[]);
  }
  if (kind === "sqlite-local") {
    try {
      const rows = sqlite()
        .prepare("select * from runs where owner_id = ? order by created_at desc limit ?")
        .all(ownerId, limit);
      return rows.map((row) => ({
        ...(row as unknown as SavedRun),
        answers: JSON.parse(String(row.answers)),
        weights: JSON.parse(String(row.weights)),
        jobs: JSON.parse(String(row.jobs)),
        citations: JSON.parse(String(row.citations)),
      }));
    } catch {
      return null;
    }
  }
  return null;
}
