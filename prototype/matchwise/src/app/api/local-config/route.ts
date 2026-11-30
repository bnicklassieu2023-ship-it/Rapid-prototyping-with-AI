import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

import { checkGrokKey, forgetGrokStatus, grokStatus } from "@/lib/grok-check";
import { isLocalRequest, writeLocalEnv } from "@/lib/local-env";
import { storeHealth } from "@/lib/store";

const NOT_LOCAL = {
  local: false,
  message: "Las claves solo se pueden guardar desde el ordenador donde corre la app.",
};

export async function GET(request: Request) {
  await connection();
  if (!isLocalRequest(request)) return Response.json(NOT_LOCAL, { status: 403 });
  const [store, grok] = await Promise.all([storeHealth(), grokStatus()]);
  return Response.json({
    local: true,
    grok,
    storage: store.kind,
    saving: store.ok,
  });
}

type Body = {
  action?: unknown;
  xaiApiKey?: unknown;
  supabaseUrl?: unknown;
  supabaseAnonKey?: unknown;
  supabaseServiceRoleKey?: unknown;
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  await connection();
  if (!isLocalRequest(request)) return Response.json(NOT_LOCAL, { status: 403 });
  const body = ((await request.json().catch(() => null)) ?? {}) as Body;
  const action = text(body.action);

  if (action === "grok") {
    const key = text(body.xaiApiKey);
    if (!key) {
      return Response.json(
        { ok: false, message: "No has escrito ninguna clave. La app funciona igual sin Grok." },
        { status: 400 },
      );
    }
    const check = await checkGrokKey(key);
    if (check === "invalid") {
      return Response.json(
        { ok: false, message: "xAI ha rechazado esa clave. No se ha guardado." },
        { status: 400 },
      );
    }
    if (check !== "ok") {
      return Response.json(
        {
          ok: false,
          message: "No se ha podido comprobar la clave con xAI (sin conexión). No se ha guardado.",
        },
        { status: 502 },
      );
    }
    writeLocalEnv({ XAI_API_KEY: key });
    forgetGrokStatus();
    return Response.json({ ok: true, message: "Clave de Grok comprobada y guardada en .env.local." });
  }

  if (action === "grok-remove") {
    writeLocalEnv({ XAI_API_KEY: null });
    forgetGrokStatus();
    return Response.json({ ok: true, message: "Clave de Grok borrada de este ordenador." });
  }

  if (action === "supabase-own") {
    const url = text(body.supabaseUrl);
    const anon = text(body.supabaseAnonKey);
    const service = text(body.supabaseServiceRoleKey);
    if (!url || !anon || !service) {
      return Response.json(
        { ok: false, message: "Faltan datos. Rellena la URL y las dos claves." },
        { status: 400 },
      );
    }
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return Response.json({ ok: false, message: "La URL no es válida." }, { status: 400 });
    }
    if (parsed.protocol !== "https:") {
      return Response.json(
        { ok: false, message: "La URL de tu proyecto debe empezar por https://." },
        { status: 400 },
      );
    }
    try {
      const client = createClient(url, service, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await client.from("runs").select("id", { head: true, count: "exact" });
      if (error) {
        return Response.json(
          {
            ok: false,
            message:
              "Tu Supabase no ha respondido bien. Comprueba las claves y que hayas ejecutado supabase/migrations/20261130120000_runs.sql. No se ha guardado.",
          },
          { status: 400 },
        );
      }
    } catch {
      return Response.json(
        { ok: false, message: "No se ha podido conectar con tu Supabase. No se ha guardado." },
        { status: 502 },
      );
    }
    writeLocalEnv({
      NEXT_PUBLIC_SUPABASE_URL: url,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
      SUPABASE_URL: url,
      SUPABASE_SERVICE_ROLE_KEY: service,
      IE_TRABAJO_REMOTE_SUPABASE: "1",
    });
    return Response.json({ ok: true, message: "Tu Supabase está comprobado y guardado en .env.local." });
  }

  if (action === "supabase-local") {
    writeLocalEnv({
      NEXT_PUBLIC_SUPABASE_URL: null,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: null,
      SUPABASE_URL: null,
      SUPABASE_SERVICE_ROLE_KEY: null,
      IE_TRABAJO_REMOTE_SUPABASE: null,
      IE_TRABAJO_LOCAL_DB: "sqlite",
    });
    return Response.json({
      ok: true,
      message:
        "Vuelve a guardar en este ordenador. Si tienes Docker, para la app y ejecuta ./start.sh otra vez para usar Supabase local.",
    });
  }

  return Response.json({ ok: false, message: "Acción desconocida." }, { status: 400 });
}
