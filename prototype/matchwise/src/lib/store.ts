import "server-only";

import { mkdirSync } from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

import type { RunMarks } from "./fit-rate";
import type { Intake } from "./intake";
import type { Card, OutReason } from "./match";

// What is stored, and nothing more (evidence-log/privacy.md):
// - runs: the four answers, the cards shown, and why others were left out.
// - marks: "fits me" or "does not fit me", the reason, and whether the
//   tester saved it as a job they would apply to, per card.
// - runs also keep the seconds from the first answer to the shortlist.
// No name, no email, no IP address, no cookie. A run id is random and is
// never linked to a person. Rejection reasons are stored against the
// opening (its URL), as privacy.md commits to.

export type StoreKind = "supabase" | "sqlite" | "none";

export type RunRow = {
  id: string;
  intake: Intake;
  cards: Card[];
  left_out: Partial<Record<OutReason, number>>;
  considered: number;
  today: string;
  seconds_to_shortlist: number | null;
};

export type MarkRow = { run_id: string; url: string; fits: boolean; reason: string | null; saved: boolean };

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]", "host.docker.internal"]);

function supabaseUrl(): string | null {
  const raw = (process.env.SUPABASE_URL || "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    // A hosted project must use HTTPS. A local one (start.sh) may use HTTP.
    if (LOCAL_HOSTS.has(url.hostname) || url.protocol === "https:") return raw;
  } catch {}
  return null;
}

function serviceKey(): string | null {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

export function storeKind(): StoreKind {
  if (supabaseUrl() && serviceKey()) return "supabase";
  if (process.env.MATCHWISE_LOCAL_DB === "sqlite" && !process.env.VERCEL) return "sqlite";
  return "none";
}

function supabase() {
  const url = supabaseUrl();
  const key = serviceKey();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

type SqliteDb = {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...params: unknown[]): unknown;
    all(...params: unknown[]): Record<string, unknown>[];
  };
};

let sqliteDb: SqliteDb | null = null;

function sqlite(): SqliteDb {
  if (sqliteDb) return sqliteDb;
  const getBuiltin = (process as unknown as { getBuiltinModule?: (id: string) => unknown }).getBuiltinModule;
  const mod = getBuiltin?.("node:sqlite") as { DatabaseSync: new (file: string) => SqliteDb } | undefined;
  if (!mod?.DatabaseSync) throw new Error("node:sqlite is not available. Use Node 22.13 or newer.");
  const file = path.join(process.cwd(), ".data", "matchwise.sqlite");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new mod.DatabaseSync(file);
  db.exec(`
    create table if not exists runs (
      id text primary key,
      created_at text not null,
      intake text not null,
      cards text not null,
      left_out text not null,
      considered integer not null,
      today text not null
    );
    create table if not exists marks (
      run_id text not null references runs (id),
      url text not null,
      created_at text not null,
      fits integer not null,
      reason text,
      primary key (run_id, url)
    );
  `);
  // Databases made before 30 November 2026 lack these columns.
  addColumn(db, "runs", "seconds_to_shortlist", "real");
  addColumn(db, "marks", "saved", "integer not null default 0");
  sqliteDb = db;
  return db;
}

function addColumn(db: SqliteDb, table: string, column: string, type: string) {
  const columns = db.prepare(`pragma table_info(${table})`).all().map((c) => String(c.name));
  if (!columns.includes(column)) db.exec(`alter table ${table} add column ${column} ${type}`);
}

export async function insertRun(row: RunRow): Promise<boolean> {
  const kind = storeKind();
  try {
    if (kind === "supabase") {
      const { error } = await supabase()!.from("runs").insert(row);
      if (error) console.error("runs insert failed", error.message);
      return !error;
    }
    if (kind === "sqlite") {
      sqlite()
        .prepare(
          "insert into runs (id, created_at, intake, cards, left_out, considered, today, seconds_to_shortlist) values (?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .run(
          row.id,
          new Date().toISOString(),
          JSON.stringify(row.intake),
          JSON.stringify(row.cards),
          JSON.stringify(row.left_out),
          row.considered,
          row.today,
          row.seconds_to_shortlist,
        );
      return true;
    }
  } catch (error) {
    console.error("runs insert failed", error instanceof Error ? error.message : error);
  }
  return false;
}

// Returns the URLs of the cards a run showed, or null if the run is unknown.
export async function runCardUrls(runId: string): Promise<string[] | null> {
  const kind = storeKind();
  try {
    if (kind === "supabase") {
      const { data, error } = await supabase()!.from("runs").select("cards").eq("id", runId).maybeSingle();
      if (error || !data) return null;
      return (data.cards as Card[]).map((c) => c.url);
    }
    if (kind === "sqlite") {
      const rows = sqlite().prepare("select cards from runs where id = ?").all(runId);
      if (rows.length === 0) return null;
      return (JSON.parse(String(rows[0]!.cards)) as Card[]).map((c) => c.url);
    }
  } catch {}
  return null;
}

export async function upsertMark(row: MarkRow): Promise<boolean> {
  const kind = storeKind();
  try {
    if (kind === "supabase") {
      const { error } = await supabase()!.from("marks").upsert({ ...row, created_at: new Date().toISOString() }, { onConflict: "run_id,url" });
      if (error) console.error("marks upsert failed", error.message);
      return !error;
    }
    if (kind === "sqlite") {
      sqlite()
        .prepare(
          `insert into marks (run_id, url, created_at, fits, reason, saved) values (?, ?, ?, ?, ?, ?)
           on conflict (run_id, url) do update set fits = excluded.fits, reason = excluded.reason, saved = excluded.saved, created_at = excluded.created_at`,
        )
        .run(row.run_id, row.url, new Date().toISOString(), row.fits ? 1 : 0, row.reason, row.saved ? 1 : 0);
      return true;
    }
  } catch (error) {
    console.error("marks upsert failed", error instanceof Error ? error.message : error);
  }
  return false;
}

export async function allRunMarks(): Promise<RunMarks[] | null> {
  const kind = storeKind();
  try {
    if (kind === "supabase") {
      const client = supabase()!;
      const [runs, marks] = await Promise.all([
        client.from("runs").select("id, cards, seconds_to_shortlist").limit(1000),
        client.from("marks").select("run_id, url, fits, reason, saved").limit(5000),
      ]);
      if (runs.error || marks.error) return null;
      return runs.data.map((r) => ({
        runId: r.id as string,
        shown: (r.cards as Card[]).length,
        secondsToShortlist: r.seconds_to_shortlist === null ? null : Number(r.seconds_to_shortlist),
        marks: marks.data
          .filter((m) => m.run_id === r.id)
          .map((m) => ({ url: m.url as string, fits: Boolean(m.fits), reason: (m.reason as string | null) ?? null, saved: Boolean(m.saved) })),
      }));
    }
    if (kind === "sqlite") {
      const db = sqlite();
      const runs = db.prepare("select id, cards, seconds_to_shortlist from runs").all();
      const marks = db.prepare("select run_id, url, fits, reason, saved from marks").all();
      return runs.map((r) => ({
        runId: String(r.id),
        shown: (JSON.parse(String(r.cards)) as Card[]).length,
        secondsToShortlist: r.seconds_to_shortlist === null || r.seconds_to_shortlist === undefined ? null : Number(r.seconds_to_shortlist),
        marks: marks
          .filter((m) => m.run_id === r.id)
          .map((m) => ({
            url: String(m.url),
            fits: Number(m.fits) === 1,
            reason: m.reason === null ? null : String(m.reason),
            saved: Number(m.saved) === 1,
          })),
      }));
    }
  } catch {}
  return null;
}
